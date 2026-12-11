// QA for the 3D hero mark: a front on still (no rest turn, no breathing) of the OGL bake beside the
// design lab render (lab3d/evidence/final/front.png) and the logo PNG, saved as
// docs/qa/logo3d/front-comparison.png. motion.js is blocked and logo3d.js is mounted directly with
// { still: true }; CSP is bypassed only to dim the guides. Server: node scripts/serve.mjs 5174.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const base = 'http://127.0.0.1:5174/';
const out = 'docs/qa/logo3d';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, bypassCSP: true });
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => { if (m.type() !== 'log' && !m.text().includes('GPU stall')) logs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
await page.route('**/js/motion.js', (r) => r.abort());
await page.goto(base, { waitUntil: 'load' });
await page.addStyleTag({ content: '.v-trace__layer--guides{opacity:0!important}.hero__canvas{background:#070b16}' });
await page.evaluate(async () => {
  const m = await import('/js/logo3d.js');
  const c = document.createElement('canvas'); c.className = 'hero__canvas';
  m.mount({ mark: document.querySelector('.hero__mark'), canvas: c, still: true }).update({ visible: true, split: 0 });
});
await page.waitForTimeout(2500);
console.log(await page.evaluate(() => [...document.querySelectorAll('.hero__canvas')].map(c => [c.className, c.width, c.height, getComputedStyle(c).opacity])));

const shot = await page.locator('.hero__canvas').screenshot();
const ref = readFileSync('F:/GIT FOLDERS/vantixia-design-lab/lab3d/evidence/final/front.png');
const logo = readFileSync('img/vantixia-mark.png');
const p2 = await browser.newPage({ viewport: { width: 1560, height: 520 } });
await p2.setContent(`<body style="margin:0;background:#070b16;display:flex;gap:20px;align-items:center;padding:20px;font:14px sans-serif;color:#ccc">
<figure style="margin:0"><img src="data:image/png;base64,${shot.toString('base64')}" style="height:420px"><figcaption>OGL bake (this site), front still</figcaption></figure>
<figure style="margin:0"><img src="data:image/png;base64,${ref.toString('base64')}" style="height:420px"><figcaption>lab3d front.png (three.js)</figcaption></figure>
<figure style="margin:0"><img src="data:image/png;base64,${logo.toString('base64')}" style="height:240px"><figcaption>img/vantixia-mark.png</figcaption></figure></body>`);
await p2.screenshot({ path: `${out}/front-comparison.png` });
console.log(logs.join('\n') || 'no errors');
await browser.close();
