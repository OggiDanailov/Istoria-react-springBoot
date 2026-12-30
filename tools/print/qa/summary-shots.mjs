// Screenshots every step of a chapter's summary card, plus a grid of all steps.
// Usage: node tools/print/qa/summary-shots.mjs <chapterId> <width> <height> <lang> <outPrefix> [waitMs]
import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
const PAGE = process.env.PAGE ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../prototypes/age-of-kings/index.html')
const [id, w, h, lang, pre, wait = '3600'] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' })
const p = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2 })).newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message))
await p.goto('file://' + PAGE); await p.waitForTimeout(400)
await p.evaluate(([l, id]) => { setLang(l); loadChapter(CHAPTERS.findIndex(c => c.id === id)); go({ screen: 'home' }); openChronicle() }, [lang, id]); await p.waitForTimeout(600)
const n = await p.evaluate(() => CH.summary?.steps.length ?? 0)
const clip = async name => { const r = await p.evaluate(() => { const st = document.querySelector('.summary[data-summary=""] .sm-stage'); st.scrollIntoView(); const b = st.getBoundingClientRect(); return { x: b.x, y: Math.max(0, b.y), width: b.width, height: Math.min(b.height, innerHeight - Math.max(0, b.y)) } }); await p.screenshot({ path: name, clip: r }) }
for (let k = 1; k <= n; k++) { if (k > 1) await p.click('.summary[data-summary=""] [data-sm="next"]'); await p.waitForTimeout(+wait); await clip(`${pre}-${k}.png`) }
fs.writeFileSync(`${pre}-grid.html`, `<body style="margin:0;display:grid;grid-template-columns:repeat(4,390px);gap:4px;background:#fff">${Array.from({ length: n }, (_, k) => `<img src="${path.basename(pre)}-${k + 1}.png" width=390>`).join('')}</body>`)
const g = await (await b.newContext({ viewport: { width: 1572, height: 600 } })).newPage()
await g.goto('file://' + path.resolve(`${pre}-grid.html`)); await g.waitForTimeout(400); await g.screenshot({ path: `${pre}-grid.png`, fullPage: true })
console.log(n, 'steps', JSON.stringify(errs)); await b.close()
