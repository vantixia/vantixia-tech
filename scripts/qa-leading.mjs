// Lists elements whose computed line-height is below 1.3 x font size and that hold text.
import { chromium } from '@playwright/test';
const origin = process.env.E2E_ORIGIN || 'http://127.0.0.1:5174';
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/about/'];
const browser = await chromium.launch();
for (const p of pages) {
  for (const w of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    await page.goto(origin + p, { waitUntil: 'load' });
    const rows = await page.evaluate(() => {
      const out = [];
      for (const el of document.body.querySelectorAll('*')) {
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!own) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none') continue;
        const fs = parseFloat(cs.fontSize);
        const lh = cs.lineHeight === 'normal' ? 1.2 * fs : parseFloat(cs.lineHeight);
        const r = el.getBoundingClientRect(); const lines = Math.round(r.height / lh);
        if (lh / fs < 1.3 && true) out.push({ sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''), fs: Math.round(fs), ratio: +(lh / fs).toFixed(3), lines, txt: el.textContent.trim().slice(0, 30) });
      }
      return out;
    });
    console.log(p, w, JSON.stringify(rows.filter((r) => true), null, 0));
    await page.close();
  }
}
await browser.close();
