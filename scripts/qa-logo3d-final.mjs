// Final QA captures for the 3D hero mark, into docs/qa/logo3d/final/:
//   handover-NNNN.png  every 100 ms from the start of the 2D draw to 2.2 s (draw, crossfade, rise)
//   tilt-*.png         pointer tilt in and back out
//   spin-*.png         drag spin, release and spring back
//   split-*.png        scroll split going out and coming back
// plus sheet-*.png contact sheets and frames.json (per frame timing and layer opacities).
// Needs the preview server: node scripts/serve.mjs 5174.
// Usage: node scripts/qa-logo3d-final.mjs [baseURL]
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';

const base = process.argv[2] || 'http://127.0.0.1:5174/';
const out = 'docs/qa/logo3d/final';
mkdirSync(out, { recursive: true });
const GL = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'];
const frames = {};

const browser = await chromium.launch({ args: GL });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
await page.addInitScript(() => {
  window.__csp = [];
  document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
});

// A fixed clip: the trace box plus the canvas overhang, measured once the page has laid out
async function region() {
  return page.evaluate(() => {
    const r = document.querySelector('.v-trace--hero').getBoundingClientRect();
    const x = Math.max(0, r.left - r.width * 0.2), y = Math.max(0, r.top - r.height * 0.2);
    return { x, y, width: Math.min(innerWidth - x, r.width * 1.4), height: Math.min(innerHeight - y, r.height * 1.4) };
  });
}
function probe() {
  return page.evaluate(() => {
    const c = document.querySelector('.hero__canvas');
    const t = document.querySelector('.v-trace--hero');
    const f = document.querySelector('.v-trace__layer--fills');
    return {
      t: Math.round(performance.now()),
      canvas: c ? Number(getComputedStyle(c).opacity) : null,
      live: c ? c.classList.contains('is-live') : false,
      trace: Number(getComputedStyle(t).opacity),
      fills: f ? Number(getComputedStyle(f).opacity) : null,
      scrollY: Math.round(scrollY),
    };
  });
}
async function shoot(set, name, clip) {
  const state = await probe();
  await page.screenshot({ path: `${out}/${name}.png`, clip });
  (frames[set] ||= []).push({ name, ...state });
}

// 1. Handover. A screenshot under SwiftShader takes longer than 100 ms, so real time
// cannot be sampled every 100 ms. Instead time is stepped: Playwright's fake clock drives
// rAF, performance.now and the idle callback, the document timeline is frozen through
// CDP (Animation.setPlaybackRate 0), and every step moves each WAAPI animation and CSS
// transition on by the same 100 ms. Time 0 is the start of the 2D line draw.
{
  const hctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const hp = await hctx.newPage();
  hp.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  hp.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  const cdp = await hctx.newCDPSession(hp);
  await cdp.send('Animation.enable');
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 0 });
  await hp.clock.install();
  await hp.goto(base, { waitUntil: 'load' });
  const advance = async (ms) => {
    await hp.evaluate((ms) => {
      document.getAnimations().forEach((a) => {
        // Only animations on the frozen document timeline (not scroll driven ones)
        if (a.timeline !== document.timeline || a.playState === 'finished' || a.playState === 'idle') return;
        const now = typeof a.currentTime === 'number' && Number.isFinite(a.currentTime) ? a.currentTime : 0;
        a.currentTime = now + ms;
      });
    }, ms);
    await hp.clock.runFor(ms);
  };
  const drawing = () => hp.evaluate(() => {
    const line = document.querySelector('.v-trace--hero .v-trace__line');
    return !!(line && line.getAnimations && line.getAnimations().length);
  });
  let guard = 0;
  while (!(await drawing()) && guard++ < 100) await advance(20);
  const hclip = await hp.evaluate(() => {
    const r = document.querySelector('.v-trace--hero').getBoundingClientRect();
    const x = Math.max(0, r.left - r.width * 0.2), y = Math.max(0, r.top - r.height * 0.2);
    return { x, y, width: Math.min(innerWidth - x, r.width * 1.4), height: Math.min(innerHeight - y, r.height * 1.4) };
  });
  for (let ms = 0; ms <= 2200; ms += 100) {
    if (ms) await advance(100);
    const state = await hp.evaluate(() => {
      const c = document.querySelector('.hero__canvas');
      return {
        canvas: c ? Number(getComputedStyle(c).opacity) : 0,
        live: !!(c && c.classList.contains('is-live')),
        trace: Number(getComputedStyle(document.querySelector('.v-trace--hero')).opacity),
      };
    });
    const name = `handover-${String(ms).padStart(4, '0')}`;
    await hp.screenshot({ path: `${out}/${name}.png`, clip: hclip, animations: 'allow' });
    (frames.handover ||= []).push({ name, t: ms, ...state });
  }
  await hctx.close();
}
await page.goto(base, { waitUntil: 'load' });
await page.waitForSelector('.hero__canvas.is-live', { timeout: 20000 });
await page.waitForTimeout(2600);
let clip = await region();
await shoot('rest', 'rest', clip);

// 2. Tilt in and out
const box = await page.evaluate(() => { const r = document.querySelector('.v-trace--hero').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
await page.mouse.move(box.x + box.w * 1.05, box.y - box.h * 0.05, { steps: 8 });
for (let i = 0; i < 6; i++) { await page.waitForTimeout(150); await shoot('tilt', `tilt-in-${i}`, clip); }
await page.mouse.move(700, 10, { steps: 4 });
for (let i = 0; i < 6; i++) { await page.waitForTimeout(150); await shoot('tilt', `tilt-out-${i}`, clip); }
await page.waitForTimeout(800);

// 3. Drag spin, release, spring back
const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
await page.mouse.move(cx - 120, cy);
await page.mouse.down();
await page.mouse.move(cx + 40, cy, { steps: 6 });
await shoot('spin', 'spin-0-drag', clip);
await page.mouse.move(cx + 160, cy, { steps: 4 });
await page.mouse.up();
await page.mouse.move(700, 10);
for (let i = 1; i <= 6; i++) { await page.waitForTimeout(220); await shoot('spin', `spin-${i}-release`, clip); }
await page.waitForTimeout(1200);
await shoot('spin', 'spin-7-settled', clip);

// 4. Scroll split out and back; the clip follows the mark (it scrolls with the page)
const heroH = await page.evaluate(() => document.querySelector('.hero').getBoundingClientRect().height);
for (let i = 1; i <= 4; i++) {
  await page.mouse.wheel(0, heroH * 0.1);
  await page.waitForTimeout(500);
  await shoot('split', `split-out-${i}`, await region());
}
for (let i = 1; i <= 4; i++) {
  await page.mouse.wheel(0, -heroH * 0.1);
  await page.waitForTimeout(500);
  await shoot('split', `split-back-${i}`, await region());
}
await page.waitForTimeout(800);
await shoot('split', 'split-back-settled', await region());

const csp = await page.evaluate(() => window.__csp);
await ctx.close();

// Contact sheets, one per set, so the frames can be reviewed side by side
const sheetCtx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const sheet = await sheetCtx.newPage();
for (const [set, list] of Object.entries(frames)) {
  const cells = list.map((f) => {
    const data = readFileSync(`${out}/${f.name}.png`).toString('base64');
    const label = `${f.name} c=${f.canvas == null ? '-' : f.canvas.toFixed(2)} tr=${f.trace.toFixed(2)}`;
    return `<figure><img src="data:image/png;base64,${data}"><figcaption>${label}</figcaption></figure>`;
  }).join('');
  await sheet.setContent(`<style>body{margin:0;background:#0b0d12;color:#ccc;font:11px monospace;display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:4px}figure{margin:0}img{width:100%;display:block;border:1px solid #333}</style>${cells}`);
  await sheet.screenshot({ path: `${out}/sheet-${set}.png`, fullPage: true });
}
await browser.close();
writeFileSync(`${out}/frames.json`, JSON.stringify({ errors, csp, frames }, null, 1));
console.log(JSON.stringify({ errors, csp, counts: Object.fromEntries(Object.entries(frames).map(([k, v]) => [k, v.length])) }));
console.log(frames.handover.map((f) => `${f.name} live=${f.live} canvas=${f.canvas.toFixed(2)} trace=${f.trace.toFixed(2)}`).join('\n'));
