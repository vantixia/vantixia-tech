import { expect, test } from '@playwright/test';
import { ORIGIN, SITEMAP_PATHS } from './helpers';

// Every inner page on the chapter system (rebuild design doc section 7): an ink hero first, every direct child of main a chapter,
// a rail link for each chapter, at most two moments, none of the retired pre-rebuild markup.
const INNER = [...SITEMAP_PATHS.filter((p) => p !== '/'), '/404.html'];
const RETIRED = [/page-hero--v/, /cta-band/, /section--v/, /data-parallax/, /class="section[ "]/, /section-head/, /section-label/, /rail-offset/, /service-index/];

for (const path of INNER) {
  test.describe(`inner: ${path}`, () => {
    test('chapters: ink hero first, every child of main is a chapter, no retired markup', async ({ page, request }) => {
      const html = await (await request.get(path)).text();
      for (const marker of RETIRED) expect(html, `retired marker ${marker}`).not.toMatch(marker);
      await page.goto(path);
      const kids = await page.evaluate(() =>
        [...document.querySelector('main')!.children].map((c) => ({ chapter: (c as HTMLElement).dataset.chapter ?? null, id: c.id })),
      );
      expect(kids.length).toBeGreaterThanOrEqual(path === '/404.html' ? 1 : 2);
      for (const k of kids) expect(k.chapter, `child ${k.id} of main`).toMatch(/^(ink|paper)$/);
      expect(kids[0].chapter).toBe('ink');
      expect(await page.locator('h1').count()).toBe(1);
      expect(await page.locator('main > [data-chapter]:first-child h1').count()).toBe(1);
    });

    test('rail: one link per chapter when the page has four or more', async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('load');
      const chapters = await page.evaluate(() => [...document.querySelectorAll('main > [data-chapter]')].map((c) => c.id));
      const rail = await page.locator('[data-rail] a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).hash.slice(1)));
      if (chapters.length >= 4) expect(rail).toEqual(chapters);
      else expect(rail).toEqual([]);
      for (const id of chapters) expect(id, 'chapter id').not.toBe('');
    });

    test('moments: at most two', async ({ page }) => {
      await page.goto(path);
      expect(await page.locator('[data-moment]').count()).toBeLessThanOrEqual(2);
    });

    for (const width of [1440, 1024, 768, 390, 320]) {
      test(`no horizontal overflow @${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path, { waitUntil: 'load' });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      });
    }

    test('JavaScript off: every heading in main is visible', async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, baseURL: ORIGIN, viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto(path);
      for (const h of await page.locator('main :is(h1, h2)').all()) await expect(h).toBeVisible();
      await context.close();
    });
  });
}
