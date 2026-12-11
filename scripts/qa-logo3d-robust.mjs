// Robustness checks for the 3D hero mark (chromium with SwiftShader). Prints a JSON report and
// writes a few screenshots to docs/qa/logo3d/final/:
//   context loss (WEBGL_lose_context) falls back to the 2D trace,
//   a resize during the rise refits the canvas,
//   a hidden tab and an off-screen hero stop the render loop (rAF calls counted over 2 s),
//   at 390 wide with touch, a horizontal swipe spins and a vertical swipe scrolls.
// The render loop's callback is the function named "frame" in js/logo3d.js; an init script
// wraps requestAnimationFrame to count those calls only.
// Needs the preview server: node scripts/serve.mjs 5174. Usage: node scripts/qa-logo3d-robust.mjs [baseURL]
import { chromium } from '@playwright/test';

const base = process.argv[2] || 'http://127.0.0.1:5174/';
const out = 'docs/qa/logo3d/final';
const report = {};
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1440, height: 900 }, deviceScaleFactor: opts.dpr || 1, hasTouch: !!opts.touch, isMobile: !!opts.touch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
    window.__frames = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => {
      if (cb && cb.name === 'frame') window.__frames++;
      return raf(cb);
    };
  });
  await page.goto(base, { waitUntil: 'load' });
  return { ctx, page, errors };
}
const frameCount = (page) => page.evaluate(() => window.__frames);
async function countOver(page, ms) {
  const a = await frameCount(page);
  await page.waitForTimeout(ms);
  return (await frameCount(page)) - a;
}
async function done(name, s, data) {
  report[name] = { ...data, errors: s.errors, csp: await s.page.evaluate(() => window.__csp) };
  await s.ctx.close();
}
const live = (page) => page.waitForSelector('.hero__canvas.is-live', { timeout: 20000 });

// 1. Context loss
{
  const s = await open();
  await live(s.page);
  await s.page.waitForTimeout(1800);
  const before = await countOver(s.page, 1000);
  await s.page.evaluate(() => {
    const c = document.querySelector('.hero__canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    gl.getExtension('WEBGL_lose_context').loseContext();
  });
  await s.page.waitForTimeout(800);
  const after = await s.page.evaluate(() => ({
    canvas: document.querySelectorAll('.hero__canvas').length,
    trace: Number(getComputedStyle(document.querySelector('.v-trace--hero')).opacity),
    fills: Number(getComputedStyle(document.querySelector('.v-trace__layer--fills')).opacity),
  }));
  const framesAfter = await countOver(s.page, 2000);
  // Scrolling and moving the pointer afterwards must not throw or restart anything
  await s.page.mouse.move(1000, 400);
  await s.page.mouse.wheel(0, 300);
  await s.page.waitForTimeout(400);
  await s.page.mouse.wheel(0, -300);
  await s.page.waitForTimeout(400);
  await s.page.screenshot({ path: `${out}/robust-context-lost.png`, clip: { x: 0, y: 0, width: 1440, height: 900 } });
  await done('contextLost', s, { framesPerSecondBefore: before, ...after, framesIn2sAfter: framesAfter });
}

// 2. Resize during the rise
{
  const s = await open();
  await live(s.page);
  await s.page.waitForTimeout(300); // mid rise
  await s.page.setViewportSize({ width: 1024, height: 768 });
  await s.page.waitForTimeout(600);
  const fit = await s.page.evaluate(() => {
    const c = document.querySelector('.hero__canvas');
    const r = c.getBoundingClientRect();
    const t = document.querySelector('.v-trace--hero').getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    return {
      backing: [c.width, c.height],
      expected: [Math.round(r.width * dpr), Math.round(r.height * dpr)],
      canvasVsTrace: [+(r.width / t.width).toFixed(3), +(r.height / t.height).toFixed(3)],
      centred: Math.abs(r.left + r.width / 2 - (t.left + t.width / 2)) < 1 && Math.abs(r.top + r.height / 2 - (t.top + t.height / 2)) < 1,
    };
  });
  await s.page.waitForTimeout(1200);
  const r = await s.page.evaluate(() => { const r = document.querySelector('.hero__canvas').getBoundingClientRect(); return { x: Math.max(0, r.left), y: Math.max(0, r.top), width: Math.min(innerWidth, r.right) - Math.max(0, r.left), height: Math.min(innerHeight, r.bottom) - Math.max(0, r.top) }; });
  await s.page.screenshot({ path: `${out}/robust-resize-1024.png`, clip: r });
  await done('resize', s, { ...fit, refitted: fit.backing[0] === fit.expected[0] && fit.backing[1] === fit.expected[1] });
}

// 3. Hidden tab, 4. hero off screen
{
  const s = await open();
  await live(s.page);
  await s.page.waitForTimeout(1500);
  const visible2s = await countOver(s.page, 2000);
  // A real tab switch: a second page brought to the front
  const other = await s.ctx.newPage();
  await other.bringToFront();
  await s.page.waitForTimeout(200);
  const realHidden = await s.page.evaluate(() => document.hidden);
  const hiddenReal2s = await countOver(s.page, 2000);
  await s.page.bringToFront();
  await other.close();
  await s.page.waitForTimeout(300);
  // Forced hidden state, in case the headless tab switch does not change visibility
  await s.page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await s.page.waitForTimeout(100);
  const hiddenForced2s = await countOver(s.page, 2000);
  await s.page.evaluate(() => {
    delete document.hidden;
    delete document.visibilityState;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await s.page.waitForTimeout(300);
  const resumed2s = await countOver(s.page, 2000);
  // Off screen: scroll the hero out of view
  const heroBottom = await s.page.evaluate(() => document.querySelector('.hero').getBoundingClientRect().bottom + scrollY);
  await s.page.evaluate((y) => scrollTo(0, y + 50), heroBottom);
  await s.page.waitForTimeout(400);
  const offscreen2s = await countOver(s.page, 2000);
  await s.page.evaluate(() => scrollTo(0, 0));
  await s.page.waitForTimeout(400);
  const back2s = await countOver(s.page, 2000);
  await done('pause', s, { visible2s, realHidden, hiddenReal2s, hiddenForced2s, resumed2s, offscreen2s, back2s });
}

// 5. Phone 390 with touch
{
  const s = await open({ viewport: { width: 390, height: 844 }, dpr: 2, touch: true });
  await s.page.evaluate(() => document.querySelector('.hero__mark').scrollIntoView({ block: 'center' }));
  await live(s.page);
  await s.page.waitForTimeout(2500);
  const cdp = await s.ctx.newCDPSession(s.page);
  const c = await s.page.evaluate(() => { const r = document.querySelector('.v-trace--hero').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; });
  await s.page.evaluate(() => {
    window.__ptr = { down: 0, move: 0, cancel: 0 };
    const cv = document.querySelector('.hero__canvas');
    cv.addEventListener('pointerdown', () => window.__ptr.down++);
    cv.addEventListener('pointermove', () => window.__ptr.move++);
    cv.addEventListener('pointercancel', () => window.__ptr.cancel++);
  });
  const clip = { x: 0, y: Math.max(0, c.y - c.w * 0.75), width: 390, height: c.w * 1.5 };
  const rest = await s.page.screenshot({ clip });
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  async function swipe(dx, dy, hold) {
    await touch('touchStart', c.x, c.y);
    for (let i = 1; i <= 10; i++) { await touch('touchMove', c.x + (dx * i) / 10, c.y + (dy * i) / 10); await s.page.waitForTimeout(16); }
    const mid = hold ? await s.page.screenshot({ clip }) : null;
    await touch('touchEnd');
    return mid;
  }
  const y0 = await s.page.evaluate(() => scrollY);
  const mid = await swipe(120, 4, true);
  await s.page.screenshot({ path: `${out}/robust-phone-swipe-mid.png`, clip });
  const yH = await s.page.evaluate(() => scrollY);
  const ptrH = await s.page.evaluate(() => ({ ...window.__ptr }));
  // How much of the image changed between rest and mid swipe
  const diff = await s.page.evaluate(async ([a, b]) => {
    const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
    const A = await load(a), B = await load(b);
    let n = 0;
    for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 60) n++;
    return +(n / (A.length / 4)).toFixed(3);
  }, [rest.toString('base64'), mid.toString('base64')]);
  await s.page.waitForTimeout(2500);
  await s.page.evaluate(() => { window.__ptr = { down: 0, move: 0, cancel: 0 }; });
  await swipe(0, -260, false);
  await s.page.waitForTimeout(800);
  const yV = await s.page.evaluate(() => scrollY);
  const ptrV = await s.page.evaluate(() => ({ ...window.__ptr }));
  await s.page.evaluate(() => document.querySelector('.hero__mark').scrollIntoView({ block: 'center' }));
  await s.page.waitForTimeout(1500);
  await s.page.screenshot({ path: `${out}/robust-phone-390.png` });
  await done('phone390', s, {
    horizontal: { scrollBefore: y0, scrollAfter: yH, pointer: ptrH, changedPixelShare: diff },
    vertical: { scrollBefore: yH, scrollAfter: yV, scrolledBy: yV - yH, pointer: ptrV },
  });
}

await browser.close();
console.log(JSON.stringify(report, null, 1));
