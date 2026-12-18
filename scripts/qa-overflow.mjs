// Horizontal overflow probe: every page at several widths, at several scroll positions; names the widest offenders.
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const origin = process.env.E2E_ORIGIN || 'http://127.0.0.1:5174';
const urls = fs.readFileSync('sitemap.xml', 'utf8').match(/<loc>[^<]+/g).map((s) => new URL(s.slice(5)).pathname);
urls.push('/404.html');
const widths = (process.env.W || '1440,1024,768,390,320').split(',').map(Number);
const browser = await chromium.launch();
let bad = 0;
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  for (const u of urls) {
    await page.goto(origin + u, { waitUntil: 'load' });
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    let worst = null;
    for (let y = 0; y <= H; y += Math.max(400, Math.floor(H / 14))) {
      await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y);
      await page.waitForTimeout(60);
      const r = await page.evaluate(() => {
        const de = document.documentElement;
        const over = de.scrollWidth - de.clientWidth;
        if (over <= 0) return { over: 0 };
        const off = [];
        for (const el of document.body.querySelectorAll('*')) {
          const b = el.getBoundingClientRect();
          if (b.right > de.clientWidth + 1 && b.width > 0) off.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} r=${Math.round(b.right)}`);
        }
        return { over, off: off.slice(0, 5) };
      });
      if (r.over && (!worst || r.over > worst.over)) worst = { ...r, y };
    }
    if (worst) { bad++; console.log('OVERFLOW', w, u, JSON.stringify(worst)); }
  }
  await ctx.close();
}
console.log('done; pages with overflow:', bad);
await browser.close();
