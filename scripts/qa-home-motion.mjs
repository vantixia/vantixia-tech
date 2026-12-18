// Home motion captures for the motion review: per moment a directory with numbered frames, filmstrip.png and report.json.
// Usage: node scripts/qa-home-motion.mjs [outDir=docs/qa/rebuild/phase6/motion]
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const out = process.argv[2] || 'docs/qa/rebuild/phase6/motion';
const base = 'http://127.0.0.1:5174/';
const browser = await chromium.launch();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MOMENTS = {
  'hero-load': { sel: '#ch-hero', frames: 'time', times: [0, 300, 900, 1800, 3200, 4500] },
  'built-broken': { sel: '#ch-built', frames: 'scroll', fractions: [-0.35, 0, 0.2, 0.4, 0.6, 0.8, 1, 1.2] },
  'cve-marquee': { sel: '#ch-cves', frames: 'time', times: [0, 800, 1600, 3200] },
  'proof-counters': { sel: '#ch-proof', frames: 'time', times: [0, 400, 900, 1600, 2600] },
  'difference-orbit': { sel: '#ch-difference', frames: 'time', times: [0, 500, 1000, 1800, 3000] },
  'seven-stages': { sel: '#ch-stages', frames: 'scroll', fractions: [-0.2, 0.1, 0.3, 0.5, 0.7, 0.9] },
};
async function run(label, vp, reducedMotion) {
  const ctx = await browser.newContext({ viewport: vp, reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'load' });
  for (const [name, m] of Object.entries(MOMENTS)) {
    const dir = `${out}/${label}/${name}`;
    await mkdir(dir, { recursive: true });
    const shots = [];
    const top = () => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, m.sel);
    const height = () => page.evaluate((s) => document.querySelector(s).offsetHeight, m.sel);
    if (m.frames === 'time') {
      if (name === 'hero-load') { await page.goto(base, { waitUntil: 'domcontentloaded' }); }
      else { await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await sleep(200); await page.evaluate((s) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY - 60 - innerHeight * 0.6, behavior: 'instant' }), m.sel); await sleep(300); }
      const t0 = Date.now();
      if (name !== 'hero-load') await page.evaluate((s) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY - 70, behavior: 'instant' }), m.sel);
      for (const t of m.times) { const wait = t - (Date.now() - t0); if (wait > 0) await sleep(wait); shots.push({ t, buf: await page.screenshot() }); }
    } else {
      const T = await top(), H = await height();
      for (const f of m.fractions) { await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), Math.max(0, T + (H - 900) * f - (f < 0 ? 0 : 0))); await sleep(700); shots.push({ scroll: Math.round(T + (H - 900) * f), buf: await page.screenshot() }); }
    }
    const names = [];
    for (let i = 0; i < shots.length; i++) { const f = `${dir}/frame-${String(i + 1).padStart(2, '0')}.png`; await writeFile(f, shots[i].buf); names.push(f); }
    const s = 0.35, w = vp.width * s;
    const html = `<body style="margin:0;background:#333;display:flex;gap:4px;width:max-content">${shots.map((x) => `<img src="data:image/png;base64,${x.buf.toString('base64')}" style="width:${w}px">`).join('')}</body>`;
    const sc = await browser.newContext({ viewport: { width: Math.round(shots.length * (w + 4)), height: Math.round(vp.height * s) } });
    const sp = await sc.newPage(); await sp.setContent(html); await sp.screenshot({ path: `${dir}/filmstrip.png` }); await sc.close();
    await writeFile(`${dir}/report.json`, JSON.stringify({ moment: name, viewport: vp, reducedMotion, frames: shots.map((x, i) => ({ file: `frame-${String(i + 1).padStart(2, '0')}.png`, t: x.t ?? null, scrollY: x.scroll ?? null })) }, null, 1));
  }
  await ctx.close();
}
const only = process.argv[3]; if (!only || only === 'desktop') await run('desktop-1440', { width: 1440, height: 900 }, false);
if (!only || only === 'reduced') await run('reduced-1440', { width: 1440, height: 900 }, true);
if (!only || only === 'phone') await run('phone-390', { width: 390, height: 844 }, false);
await browser.close();
console.log('done');
