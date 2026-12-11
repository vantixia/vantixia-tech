// QA for the 3D hero mark: screenshots into docs/qa/logo3d/ (front rest, mid rise, tilted, mid spin,
// spring back, scroll split, 390 wide, reduced motion 2D, WebGL disabled 2D) and a JSON report of
// console errors and CSP violations per run. Needs the preview server: node scripts/serve.mjs 5174.
// Usage: node scripts/qa-logo3d.mjs [baseURL]
import { chromium } from '@playwright/test';
const base = process.argv[2] || 'http://127.0.0.1:5174/';
const out = 'docs/qa/logo3d';
const GL = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'];
const report = {};

async function open(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1440, height: 900 }, reducedMotion: opts.reduced ? 'reduce' : 'no-preference', deviceScaleFactor: opts.dpr || 1, hasTouch: !!opts.touch, isMobile: !!opts.touch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  await page.goto(base, { waitUntil: 'load' });
  return { ctx, page, errors };
}
async function clipOf(page, sel) {
  return page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); const x = Math.max(0, r.left), y = Math.max(0, r.top); return { x, y, width: Math.min(innerWidth, r.right) - x, height: Math.min(innerHeight, r.bottom) - y }; }, sel);
}
async function finish(name, s) {
  report[name] = { errors: s.errors, csp: await s.page.evaluate(() => window.__csp), canvas: await s.page.evaluate(() => !!document.querySelector('.hero__canvas')) };
  await s.ctx.close();
}

let browser = await chromium.launch({ args: GL });
// Desktop: rest, tilt, spin, split
let s = await open(browser);
await s.page.waitForSelector('.hero__canvas.is-live', { timeout: 20000 });
await s.page.waitForTimeout(400);
await s.page.screenshot({ path: `${out}/handover-mid-rise.png`, clip: await clipOf(s.page, '.hero__canvas') });
await s.page.waitForTimeout(2000);
await s.page.screenshot({ path: `${out}/front-rest.png`, clip: await clipOf(s.page, '.hero__canvas') });
const box = await s.page.evaluate(() => { const r = document.querySelector('.v-trace--hero').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
await s.page.mouse.move(box.x + box.w * 1.05, box.y - box.h * 0.05, { steps: 8 });
await s.page.waitForTimeout(1200);
await s.page.screenshot({ path: `${out}/tilted.png`, clip: await clipOf(s.page, '.hero__canvas') });
const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
await s.page.mouse.move(cx - 80, cy);
await s.page.mouse.down();
await s.page.mouse.move(cx + 120, cy, { steps: 10 });
await s.page.waitForTimeout(150);
await s.page.screenshot({ path: `${out}/mid-spin.png`, clip: await clipOf(s.page, '.hero__canvas') });
await s.page.mouse.up();
await s.page.mouse.move(700, 10); // off the hero (onto the header), so the tilt returns to rest
await s.page.waitForTimeout(2500);
await s.page.screenshot({ path: `${out}/after-spring-back.png`, clip: await clipOf(s.page, '.hero__canvas') });
const heroH = await s.page.evaluate(() => document.querySelector('.hero').getBoundingClientRect().height);
await s.page.mouse.wheel(0, heroH * 0.3);
await s.page.waitForTimeout(1500);
await s.page.screenshot({ path: `${out}/scroll-split.png`, clip: await clipOf(s.page, '.hero__canvas') });
await finish('desktop', s);

// Phone 390
s = await open(browser, { viewport: { width: 390, height: 844 }, dpr: 2, touch: true });
await s.page.evaluate(() => document.querySelector('.hero__mark').scrollIntoView({ block: 'center' }));
await s.page.waitForSelector('.hero__canvas.is-live', { timeout: 20000 });
await s.page.waitForTimeout(2500);
await s.page.screenshot({ path: `${out}/phone-390.png` });
await finish('phone', s);

// Reduced motion: 2D only
s = await open(browser, { reduced: true });
await s.page.waitForTimeout(3000);
await s.page.screenshot({ path: `${out}/reduced-motion-2d.png`, clip: { x: 0, y: 0, width: 1440, height: 900 } });
await finish('reduced', s);
await browser.close();

// WebGL disabled: 2D only
browser = await chromium.launch({ args: ['--disable-webgl', '--disable-3d-apis'] });
s = await open(browser);
await s.page.waitForTimeout(4000);
await s.page.screenshot({ path: `${out}/webgl-disabled-2d.png`, clip: { x: 0, y: 0, width: 1440, height: 900 } });
report.nowebgl_requests = 'see canvas flag';
await finish('nowebgl', s);
await browser.close();
console.log(JSON.stringify(report, null, 1));
