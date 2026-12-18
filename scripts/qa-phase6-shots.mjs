// One viewport shot per chapter, then a contact sheet per page and width (by-eye review).
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const origin = 'http://127.0.0.1:5174';
const out = 'docs/qa/rebuild/phase6';
const jobs = JSON.parse(process.argv[2]); // [[path, width, name], ...]
const browser = await chromium.launch();
for (const [p, w, name] of jobs) {
  const h = w >= 768 ? 900 : 700;
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(origin + p, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const n = await page.locator('main > .chapter, main > section').count();
  const imgs = [];
  for (let i = 0; i < n; i++) {
    await page.evaluate((i) => { const el = document.querySelectorAll('main > .chapter, main > section')[i]; scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: 'instant' }); }, i);
    await page.waitForTimeout(450);
    imgs.push((await page.screenshot()).toString('base64'));
  }
  await ctx.close();
  const per = 4, scale = w >= 768 ? 0.5 : 0.7;
  const html = `<body style="margin:0;background:#444;display:grid;grid-template-columns:repeat(${per},auto);gap:6px;width:max-content">${imgs.map((b) => `<img src="data:image/png;base64,${b}" style="width:${w * scale}px">`).join('')}</body>`;
  const sheetCtx = await browser.newContext({ viewport: { width: Math.round(per * (w * scale + 6)), height: 600 } });
  const sp = await sheetCtx.newPage();
  await sp.setContent(html);
  await sp.screenshot({ path: `${out}/sheet-${name}-${w}.png`, fullPage: true });
  await sheetCtx.close();
  console.log('sheet', name, w, n);
}
await browser.close();
