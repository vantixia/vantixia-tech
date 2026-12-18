// Frame captures of the 3D mark docked in "Built, Then Broken": one PNG per stage (and the hero) into
// docs/qa/rebuild/phase4/. Chromium with SwiftShader. Needs the preview server (node scripts/serve.mjs 5174).
// Usage: node scripts/qa-logo3d-stages.mjs [baseURL] [width] [height]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] || 'http://127.0.0.1:5174/';
const width = Number(process.argv[3] || 1440);
const height = Number(process.argv[4] || 900);
const out = 'docs/qa/rebuild/phase4';
mkdirSync(out, { recursive: true });
const STAGES = ['sketch', 'build', 'test', 'attack', 'release'];
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
await page.goto(base, { waitUntil: 'load' });
await page.waitForSelector('.hero__canvas.is-live', { timeout: 30000 });
await page.waitForTimeout(2500);
await page.screenshot({ path: `${out}/stage-hero-${width}.png` });
for (let i = 0; i < STAGES.length; i++) {
  // Test stage: three points of its scan
  const ts = STAGES[i] === 'test' ? [0.2, 0.5, 0.8] : [0.5];
  for (const t of ts) {
    await page.evaluate(([step, tt]) => {
      const s = document.querySelector('[data-sequence]');
      const stage = s.querySelector('.sequence__stage');
      const top = s.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + ((step + tt) / 5) * (s.offsetHeight - stage.offsetHeight), behavior: 'instant' });
    }, [i, t]);
    await page.waitForTimeout(1600);
    const suffix = ts.length > 1 ? `-${Math.round(t * 100)}` : '';
    await page.screenshot({ path: `${out}/stage-${i + 1}-${STAGES[i]}${suffix}-${width}.png` });
  }
}
console.log(JSON.stringify({ errors }));
await browser.close();
