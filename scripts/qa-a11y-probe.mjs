// Probes behind the Phase 6 a11y triage: marquee focus visibility, footer tap targets, brand word under reduced motion.
import { chromium } from '@playwright/test';
const origin = process.env.E2E_ORIGIN || 'http://127.0.0.1:5174';
const browser = await chromium.launch();
{ // marquee focus
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(origin + '/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector('.cve-strip').scrollIntoView());
  await page.waitForTimeout(500);
  const out = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab'); await page.waitForTimeout(700);
    const r = await page.evaluate(() => {
      const a = document.activeElement; if (!a || !a.closest('.cve-strip')) return null;
      const b = a.getBoundingClientRect(); const rail = a.closest('.mo-mq__rail')?.getBoundingClientRect();
      const cs = getComputedStyle(a);
      return { t: a.textContent.trim().slice(0, 18), l: Math.round(b.left), r: Math.round(b.right), rail: rail && [Math.round(rail.left), Math.round(rail.right)], clone: !!a.closest('.mo-mq__clone'), outline: cs.outlineStyle + ' ' + cs.outlineWidth, vis: b.left >= (rail?.left ?? 0) - 1 && b.right <= (rail?.right ?? 1440) + 1, y: Math.round(b.top) };
    });
    if (r) out.push(r);
  }
  console.log('marquee tab stops', JSON.stringify(out));
  await page.close();
}
{ // footer tap targets at 390
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await page.goto(origin + '/', { waitUntil: 'load' });
  const r = await page.evaluate(() => [...document.querySelectorAll('.site-footer a, .site-header a, .site-header button')].map((a) => { const b = a.getBoundingClientRect(); return b.width && b.height && (b.height < 24 || b.width < 24) ? `${a.textContent.trim().slice(0, 20)} ${Math.round(b.width)}x${Math.round(b.height)}` : null; }).filter(Boolean));
  console.log('small targets 390', JSON.stringify(r));
  await page.close();
}
{ // brand word under reduced motion
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(origin + '/', { waitUntil: 'load' });
  for (const y of [0, 900, 1800]) {
    await page.evaluate((yy) => scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(900);
    console.log('reduced y', y, await page.evaluate(() => { const s = document.querySelector('.brand__word span'); const c = getComputedStyle(s); return `op ${c.opacity} tr ${c.transform} header ${document.querySelector('.site-header').className}`; }));
  }
  await ctx.close();
}
await browser.close();
