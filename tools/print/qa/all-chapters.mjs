// Checks every chapter in both languages: the home screen and the chronicle render without
// 'undefined' or 'NaN', no page errors, and every summary card mounts and steps through.
// Usage: node tools/print/qa/all-chapters.mjs   (after building prototypes/age-of-kings/index.html)
import { chromium } from 'playwright'
import path from 'path'
import { fileURLToPath } from 'url'
const PAGE = process.env.PAGE ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../prototypes/age-of-kings/index.html')
const b = await chromium.launch({ channel: 'chrome' })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message))
await p.goto('file://' + PAGE); await p.waitForTimeout(500)
const problems = []
for (const lang of ['en', 'bg']) {
  const n = await p.evaluate(l => { setLang(l); return CHAPTERS.length }, lang)
  for (let i = 0; i < n; i++) {
    const r = await p.evaluate(async i => {
      loadChapter(i); go({ screen: 'home' }); const home = document.getElementById('app').innerText
      openChronicle(); await new Promise(r => setTimeout(r, 150)); const sheet = document.getElementById('sheet-body')?.innerText ?? ''
      const sm = document.querySelector('.summary')
      if (sm) { const nx = sm.querySelector('[data-sm="next"]'); for (let k = 0; k < (CH.summary?.steps.length ?? 0); k++) nx.click() }
      closeSheet?.()
      return { id: CH.id, undef: /\bundefined\b|\bNaN\b/.test(home + sheet), summary: !!CH.summary, smMounted: !!sm }
    }, i)
    if (r.undef) problems.push(`${lang} ${r.id}: undefined/NaN in text`)
    if (r.summary && !r.smMounted) problems.push(`${lang} ${r.id}: summary not mounted`)
  }
}
console.log(JSON.stringify({ chapters: await p.evaluate(() => CHAPTERS.length), problems, errors: errs }, null, 1)); await b.close()
process.exit(problems.length || errs.length ? 1 : 0)
