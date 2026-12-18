import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { ORIGIN } from './helpers';

// docs/page-template.html with the shared header and footer stamped in (as scripts/sync-partials.mjs does) must render
// as a working chapter page: no errors, no overflow, ink hero, a paper chapter that themes the header, the two-tone h1.
const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8');
const stamp = (page: string, name: string, content: string) =>
  page.replace(new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`), `$1\n${content.trim()}\n$2`);
const PAGE = stamp(stamp(read('docs/page-template.html'), 'header', read('partials/header.html')), 'footer', read('partials/footer.html'));
const URL_ = `${ORIGIN}/__fixture/template.html`;

for (const width of [1440, 390, 320]) {
  test(`template: renders as a chapter page @${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', (r) => { if (r.status() >= 400 && r.url() !== URL_) errors.push(`${r.status()} ${r.url()}`); });
    await page.route(URL_, (r) => r.fulfill({ body: PAGE, contentType: 'text/html' }));
    await page.goto(URL_, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.documentElement.dataset.chapters === 'ready');

    expect(await page.locator('h1').count()).toBe(1);
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('ink');
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(width);
    // the second sentence of the h1 sits on its own line in the accent
    const [first, rest] = await page.evaluate(() => {
      const h1 = document.querySelector('h1')!;
      const span = h1.querySelector('.h-two__rest')!;
      return [getComputedStyle(h1).color, getComputedStyle(span).color];
    });
    expect(rest).not.toBe(first);

    await page.evaluate(() => {
      const top = document.getElementById('ch-1')!.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top - 20, behavior: 'instant' });
    });
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('paper');

    if (width >= 1024) await expect(page.locator('[data-rail]')).toBeVisible();
    else await expect(page.locator('[data-rail]')).toBeHidden();
    expect(errors).toEqual([]);
  });
}
