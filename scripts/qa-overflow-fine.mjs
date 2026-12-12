import { chromium } from '@playwright/test';
const origin = process.env.E2E_ORIGIN || 'http://127.0.0.1:5174';
const [w, h] = (process.env.VP || '1440x900').split('x').map(Number);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: w, height: h } });
await page.goto(origin + (process.argv[2] || '/'), { waitUntil: 'load' });
await page.waitForTimeout(3500); // logo starts at 3 s
const H = await page.evaluate(() => document.documentElement.scrollHeight);
let max = 0;
for (let y = 0; y <= H; y += 90) {
  await page.mouse.wheel(0, 90);
  await page.waitForTimeout(50);
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, y: scrollY }));
  if (r.sw > r.cw) { console.log('OVER', JSON.stringify(r)); max = Math.max(max, r.sw); console.log(await page.evaluate(() => { const o=[]; for (const el of document.body.querySelectorAll('*')) { const b = el.getBoundingClientRect(); if (b.right > innerWidth + 1) o.push(el.tagName + '.' + String(el.className).slice(0,40) + ' r=' + Math.round(b.right) + ' pos=' + getComputedStyle(el).position); } return o.slice(0,8).join(' | ') + ' html:' + getComputedStyle(document.documentElement).overflowX + ' body:' + getComputedStyle(document.body).overflowX; })); break; }
}
console.log('height', H, 'max', max);
await browser.close();
