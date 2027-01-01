// Builds index.html from template.html and every generated chapter that has game data.
//
//   node build.mjs
//
// Reads tools/content-gen/chapters.json for the chapter order and names, and for each chapter
// content/generated/<folder>/{games.json, chapter.md, *_batch*.json}. Items the fact-check
// flagged (reviewFlags) are left out.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '../..')
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/content-gen/chapters.json'), 'utf8'))
const GENERATED = path.resolve(ROOT, 'tools/content-gen', CONFIG.outputRoot)

const ok = item => !item.reviewFlags?.length

function sectionsFrom(markdown) {
  const body = markdown.split('\n---\n')[0]
  // Split on the section headings ("## Title {#id}"); everything up to the next heading is the section
  return body.split(/^## /m).slice(1).map(part => {
    const [heading, ...rest] = part.split('\n')
    const [, title, id] = heading.match(/^(.*?) \{#([\w-]+)\}\s*$/)
    return { id, title, body: rest.join('\n').trim() }
  })
}

// Every usable single-answer quiz question, by difficulty: the page draws two rounds of ten (4 easy, 3 medium,
// 3 hard) from it for each attempt of the chapter test, so a retake gets new questions
// Other wordings of a question or statement ("variants"): each attempt of the test uses one of the wordings
const alts = (vs, f) => vs?.length ? { alts: vs.map(f) } : {}
function quizPool(dir, bg = false) {
  const byLevel = { 1: [], 2: [], 3: [] }
  for (const file of fs.readdirSync(dir).filter(f => /_batch\d+\.json$/.test(f)).sort()) {
    const bgFile = path.join(dir, file.replace(/\.json$/, '.bg.json'))
    const en = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).questions
    const tr = bg && fs.existsSync(bgFile) ? JSON.parse(fs.readFileSync(bgFile, 'utf8')).questions : en
    en.forEach((q, i) => {
      if (ok(q) && q.correctAnswers.length === 1 && q.options.every(o => o.length <= 80)) byLevel[q.difficulty].push({ ...q, question: tr[i].question, options: tr[i].options, explanation: tr[i].explanation, variants: bg ? tr[i].variants : q.variants })
    })
  }
  return Object.fromEntries(Object.entries(byLevel).map(([lvl, qs]) => [lvl,
    qs.map(q => ({ q: q.question, options: q.options, a: q.correctAnswers[0], level: q.difficulty, why: q.explanation, sec: q.textReference.replace(/^#/, ''), ...alts(q.variants, v => ({ q: v.question, ...(v.options && { options: v.options, a: v.correctAnswers[0] }), ...(v.explanation && { why: v.explanation }) })) }))]))
}

const chapters = []
const gameSets = (g, c) => ({
    timelines: g.timelines.map(t => ({ name: t.name, blurb: t.blurb, events: t.events.filter(ok).map(e => ({ label: e.label, when: e.when, y: e.year, fact: e.fact, sec: e.sectionId })) }))
    .filter(t => t.events.length >= 3),
  matches: g.matchSets.map(m => { const pairs = m.pairs.filter(ok); return { name: m.name, blurb: m.blurb, pairs: pairs.map(p => [p.name, p.match]), secs: pairs.map(p => p.sectionId) } })
    .filter(m => m.pairs.length >= 3),
  decks: g.trueFalseDecks.map(d => ({ name: d.name, blurb: d.blurb, cards: d.cards.filter(ok).map(x => ({ claim: x.claim, answer: x.answer, why: x.why, sec: x.sectionId, ...alts(x.variants, v => ({ claim: v.claim, answer: v.answer ?? x.answer, why: v.why ?? x.why })) })) }))
    .filter(d => d.cards.length >= 4),
  odds: [{ name: 'Who Doesn’t Belong?', blurb: 'Spot the odd one out', rounds: g.oddOneOut.filter(ok).map(o => ({ items: o.items, odd: o.oddIndex, why: o.why, sec: o.sectionId })) }]
    .filter(o => o.rounds.length >= 3),
  whos: g.whoAmI.map(w => ({ name: w.name, blurb: w.blurb, people: w.people.filter(ok).map(p => ({ name: p.name, options: p.options, clues: p.clues, sec: p.sectionId })) }))
    .filter(w => w.people.length >= 2),
  maps: [{ name: 'Where It Happened', blurb: 'Place the towns on the map', places: g.places.filter(p => ok(p) && inArea(p, c.mapArea)).map(p => ({ name: p.name, lat: p.lat, lon: p.lon, why: p.why, sec: p.sectionId })) }]
    .filter(m => m.places.length >= 3),
})
// Bulgarian: the chapters' short names (from the translation run) and their periods ("27 BC-AD 14" -> "27 г. пр.н.е. – 14 г. сл.н.е.")
const BG_SHORTS = (() => { try { return JSON.parse(fs.readFileSync(path.join(HERE, '../../tools/content-gen/glossary.bg.json'), 'utf8')).shorts ?? {} } catch { return {} } })()
BG_SHORTS.kingdom ??= 'Царството'
function bgPeriod(p) {
  const m = p.replace(/–/g, '-').match(/^(c\. )?(AD )?(\d+)( BC| BCE)?\s*-\s*(AD )?(\d+)( BC| BCE)?$/)
  if (!m) return p
  const [, c, ad1, a, bc1, ad2, b, bc2] = m, era2 = bc2 ? 'пр.н.е.' : 'сл.н.е.', era1 = bc1 || (!ad1 && bc2) ? 'пр.н.е.' : 'сл.н.е.'
  return (c ? 'ок. ' : '') + (era1 === era2 ? `${a}–${b} г. ${era2}` : `${a} г. ${era1} – ${b} г. ${era2}`)
}
for (const c of CONFIG.chapters) {
  const dir = path.join(GENERATED, c.folder)
  if (!fs.existsSync(path.join(dir, 'games.json'))) { console.log(`- ${c.id}: no games.json yet, skipped`); continue }
  const g = JSON.parse(fs.readFileSync(path.join(dir, 'games.json'), 'utf8'))
  const markdown = fs.readFileSync(path.join(dir, 'chapter.md'), 'utf8')
  const sections = sectionsFrom(markdown)
  // The chronicle must show the whole chapter: compare word counts with the file
  const words = t => t.split(/\s+/).filter(Boolean).length
  const expected = words(markdown.split('\n---\n')[0].split(/^## .*$/m).slice(1).join(' '))
  const got = sections.reduce((n, x) => n + words(x.body), 0)
  if (got !== expected) throw new Error(`${c.id}: chronicle has ${got} words but chapter.md has ${expected}`)
  const ch = {
    id: c.id, era: c.era, short: c.short, title: c.chapterName.replace(/\s*\([^)]*\)\s*$/, '').replace(/^(Early Republic|Middle Republic|Late Republic|Empire):\s*/, '').replace(/ - /g, ': '), period: c.period.replace('BCE', 'BC'),
    sources: c.sources, briefing: g.briefing, sections, battle: c.battle,
    ...gameSets(g, c),
    quizPool: quizPool(dir),
    // optional, written by hand: people, dates and Latin words, each linked to its section
    // optional, written by hand: small maps shown at the start of chronicle sections
    chronicleMaps: fs.existsSync(path.join(dir, 'maps.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'maps.json'), 'utf8')).maps : [],
    keyFacts: fs.existsSync(path.join(dir, 'keyfacts.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'keyfacts.json'), 'utf8')) : null,
    // optional, written by hand: 'the chapter in one minute', an animated summary at the end of the chronicle
    summary: fs.existsSync(path.join(dir, 'summary.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'summary.json'), 'utf8')) : null,
    // optional, written by hand: more step-by-step cards of the same kind, shown inside chronicle sections (by key, via CHRONICLE_EXTRAS)
    cards: fs.existsSync(path.join(dir, 'cards.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'cards.json'), 'utf8')) : null,
  }
  // the Bulgarian version, where it exists: the chronicle, Key facts and the chapter's names (from content-gen)
  const bgFile = path.join(dir, 'chapter.bg.md')
  if (fs.existsSync(bgFile)) {
    const md = fs.readFileSync(bgFile, 'utf8'), bgSections = sectionsFrom(md)
    if (bgSections.map(x => x.id).join() !== sections.map(x => x.id).join()) throw new Error(`${c.id}: chapter.bg.md has different sections`)
    const h1 = (md.match(/^# (.+)$/m) ?? [])[1] ?? ch.title
    const kfFile = path.join(dir, 'keyfacts.bg.json'), kf = fs.existsSync(kfFile) ? JSON.parse(fs.readFileSync(kfFile, 'utf8')) : null
    if (kf) kf.terms = kf.terms.map(t => ({ ...t, english: t.bulgarian ?? t.english }))
    ch.bg = { title: h1.replace(/\s*\([^)]*\)\s*$/, '').replace(/^[^:]{3,30}:\s+(?=\S)/, m => /република|империя|царство/i.test(m) ? '' : m), short: BG_SHORTS[c.id] ?? null, period: bgPeriod(ch.period), sections: bgSections, keyFacts: kf, chronicleMaps: fs.existsSync(path.join(dir, 'maps.bg.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'maps.bg.json'), 'utf8')).maps : null, summary: fs.existsSync(path.join(dir, 'summary.bg.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'summary.bg.json'), 'utf8')) : null, cards: fs.existsSync(path.join(dir, 'cards.bg.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'cards.bg.json'), 'utf8')) : null }
    const gbgFile = path.join(dir, 'games.bg.json')
    if (fs.existsSync(gbgFile)) { const gb = JSON.parse(fs.readFileSync(gbgFile, 'utf8')); Object.assign(ch.bg, gameSets(gb, c), { briefing: gb.briefing, quizPool: quizPool(dir, true) }) }
  }
  // Every link must point at a real section
  const ids = new Set(sections.map(s => s.id))
  const links = [...ch.timelines.flatMap(t => t.events.map(e => e.sec)), ...ch.matches.flatMap(m => m.secs), ...ch.decks.flatMap(d => d.cards.map(x => x.sec)),
    ...ch.odds.flatMap(o => o.rounds.map(r => r.sec)), ...ch.whos.flatMap(w => w.people.map(p => p.sec)), ...ch.maps.flatMap(m => m.places.map(p => p.sec)),
    ...Object.values(ch.quizPool).flat().map(x => x.sec),
    ...(ch.keyFacts ? [...ch.keyFacts.people, ...ch.keyFacts.dates, ...ch.keyFacts.terms].map(x => x.sec) : []),
    ...ch.chronicleMaps.map(m => m.sec)]
  if (ch.battle && !ids.has(ch.battle.sec)) links.push(ch.battle.sec)
  const broken = links.filter(l => !ids.has(l))
  if (broken.length) throw new Error(`${c.id}: links to unknown sections: ${[...new Set(broken)].join(', ')}`)
  // Key facts must have the fields the app shows (a term written as name/text showed as "undefined")
  for (const [kf, lang] of [[ch.keyFacts, 'english'], [ch.bg?.keyFacts, 'bulgarian']]) {
    if (!kf) continue
    const bad = [...kf.people.filter(p => !p.name || !p.text), ...kf.dates.filter(d => !d.when || !d.text), ...kf.terms.filter(t => !t.latin || !t[lang])]
    if (bad.length) throw new Error(`${c.id}: ${bad.length} key fact(s) missing fields (${lang}): ${JSON.stringify(bad[0])}`)
  }
  chapters.push(ch)
  const count = k => ch[k].reduce((n, s) => n + (s.events ?? s.pairs ?? s.cards ?? s.rounds ?? s.people ?? s.places ?? s.questions).length, 0)
  const pool = ch.quizPool, sizes = [1, 2, 3].map(l => pool[l].length)
  if (sizes[0] < 8 || sizes[1] < 6 || sizes[2] < 6) console.log(`  ! ${c.id}: small quiz pool (easy/medium/hard ${sizes.join('/')}), fewer questions per round`)
  console.log(`- ${c.id}: ${['timelines', 'matches', 'decks', 'odds', 'whos', 'maps'].map(k => `${k} ${ch[k].length}/${count(k)}`).join(', ')}, quiz pool ${sizes.join('/')}`)
}
if (!chapters.length) throw new Error('No chapters with game data')

const template = fs.readFileSync(path.join(HERE, 'template.html'), 'utf8')
// Map Drop: Italy for the early chapters, the Mediterranean once Rome fights overseas (as in content-gen)
function inArea(p, area = 'italy') {
  const [lat, lon] = area === 'wide' ? [[29, 56], [-10, 46]] : area === 'mediterranean' ? [[29, 47.5], [-10, 37]] : [[36, 47.5], [6, 19.5]]
  return p.lat > lat[0] && p.lat < lat[1] && p.lon > lon[0] && p.lon < lon[1]
}
const land = fs.readFileSync(path.join(HERE, 'land.json'), 'utf8').trim()
// Embedded JSON must not close the <script> tag
const json = v => JSON.stringify(v).replace(/</g, '\\u003c')
// Hold the Line, the chapter battles, from ../hold-the-line (game.css and game.js)
const HTL = path.resolve(HERE, '../hold-the-line')
const BUILD = new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })   // shown in the corner of the battle screen, so a tester can tell which version is running

const htl = `<script>const HTL_CSS = ${json(fs.readFileSync(path.join(HTL, 'game.css'), 'utf8'))}; window.HTL_BG = ${json(JSON.parse(fs.readFileSync(path.join(HTL, 'strings.bg.json'), 'utf8')))}</script>\n<script>\n${fs.readFileSync(path.join(HTL, 'game.js'), 'utf8').replace('__HTL_BUILD__', BUILD)}\n</script>`
const html = template.replace('__HTL__', () => htl).replace('__ERAS__', () => json(CONFIG.eras)).replace('__CHAPTERS__', () => json(chapters)).replace('__LAND__', () => land).replace('__EMPIRE__', () => fs.readFileSync(path.join(ROOT, 'content/empire/territory.json'), 'utf8').trim())
fs.writeFileSync(path.join(HERE, 'index.html'), html)
// the same app as a complete page, for the password-protected test site (avecaesar.org/play): dist/play.html
fs.mkdirSync(path.join(HERE, 'dist'), { recursive: true })
fs.writeFileSync(path.join(HERE, 'dist', 'play.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow"><title>Ave Caesar · test</title>
<link rel="manifest" href="manifest.webmanifest" crossorigin="use-credentials">
<meta name="theme-color" content="#8e2b22"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Ave Caesar">
<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png"></head>
<body>
${html}
</body></html>
`)
// installable from the phone's browser ("Add to Home screen"): it then opens full-screen like an app,
// with no address bar and, on an iPhone, no Safari swipe-back
fs.writeFileSync(path.join(HERE, 'dist', 'manifest.webmanifest'), JSON.stringify({
  name: 'Ave Caesar', short_name: 'Ave Caesar', start_url: './', scope: './', display: 'standalone', orientation: 'portrait',
  background_color: '#8e2b22', theme_color: '#8e2b22',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
}, null, 2))
for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png']) fs.copyFileSync(path.join(HERE, 'icons', f), path.join(HERE, 'dist', f))
console.log(`index.html: ${chapters.length} chapters, ${Math.round(html.length / 1024)} KB`)
