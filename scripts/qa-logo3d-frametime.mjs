// Frame cost of the 3D mark (software GL, so an upper bound): rAF rate and the CPU time of the logo's
// own frame callback, in the hero and in each stage of "Built, Then Broken". Needs the preview server.
// Usage: node scripts/qa-logo3d-frametime.mjs [baseURL]
import { chromium } from '@playwright/test';
const base = process.argv[2] || 'http://127.0.0.1:5174/';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.addInitScript(() => {
  window.__t = { n: 0, ms: 0, max: 0 };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => {
    if (cb && cb.name === 'frame') {
      return raf((time) => {
        const s = performance.now();
        cb(time);
        const d = performance.now() - s;
        window.__t.n++; window.__t.ms += d; window.__t.max = Math.max(window.__t.max, d);
      });
    }
    return raf(cb);
  };
});
await page.goto(base, { waitUntil: 'load' });
await page.waitForSelector('.hero__canvas.is-live', { timeout: 30000 });
await page.waitForTimeout(2500);
const out = {};
async function sample(name) {
  await page.evaluate(() => { window.__t = { n: 0, ms: 0, max: 0 }; });
  await page.waitForTimeout(2000);
  const t = await page.evaluate(() => window.__t);
  out[name] = { fps: +(t.n / 2).toFixed(1), meanMs: +(t.ms / Math.max(t.n, 1)).toFixed(2), maxMs: +t.max.toFixed(1) };
}
await sample('hero');
const names = ['sketch', 'build', 'test', 'attack', 'release'];
for (let i = 0; i < 5; i++) {
  await page.evaluate((p) => {
    const s = document.querySelector('[data-sequence]');
    const stage = s.querySelector('.sequence__stage');
    window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + p * (s.offsetHeight - stage.offsetHeight), behavior: 'instant' });
  }, (i + 0.5) / 5);
  await page.waitForTimeout(1200);
  await sample(names[i]);
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
