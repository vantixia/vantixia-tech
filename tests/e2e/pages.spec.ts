import { test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { SITEMAP_PATHS, VIEWPORTS, ORIGIN, check, monitor, pageName, scrollThrough } from './helpers';

for (const path of SITEMAP_PATHS) {
  for (const vp of VIEWPORTS) {
    test(`pages: ${path} @${vp.width}`, async ({ page }, info) => {
      await page.setViewportSize(vp);
      const m = await monitor(page);
      const resp = await page.goto(path, { waitUntil: 'load' });
      await page.waitForLoadState('networkidle').catch(() => {});
      await scrollThrough(page);
      await page.waitForLoadState('networkidle').catch(() => {});

      check('http-200', resp?.status() === 200, `status ${resp?.status()}`);

      const h1 = await page.locator('h1').count();
      check('single-h1', h1 === 1, `found ${h1} h1`);

      const title = (await page.title()).trim();
      check('title', title.length > 0, `title "${title}"`);
      const desc = ((await page.locator('meta[name="description"]').getAttribute('content').catch(() => null)) ?? '').trim();
      check('meta-description', desc.length > 0, `description "${desc}"`);

      check('console-errors', m.consoleErrors.length === 0, m.consoleErrors.join(' | '));
      check('page-errors', m.pageErrors.length === 0, m.pageErrors.join(' | '));
      const csp: string[] = await page.evaluate(() => (window as any).__csp);
      check('csp-violations', csp.length === 0, csp.join(' | '));
      check('foreign-requests', m.foreign.length === 0, m.foreign.join(' | '));
      check('failed-requests', m.failed.length === 0 && m.badStatus.length === 0, [...m.failed, ...m.badStatus].join(' | '));

      const ov = await page.evaluate(() => {
        const iw = window.innerWidth;
        const sw = document.documentElement.scrollWidth;
        const culprits: string[] = [];
        if (sw > iw) {
          document.querySelectorAll('body *').forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.right > iw + 1 && culprits.length < 5)
              culprits.push(`${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]} right=${Math.round(r.right)}`);
          });
        }
        return { iw, sw, culprits };
      });
      check('horizontal-overflow', ov.sw <= ov.iw, `scrollWidth ${ov.sw} > innerWidth ${ov.iw}; ${ov.culprits.join(', ')}`);

      const dir = `docs/qa/e2e/${info.project.name}`;
      mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: `${dir}/${pageName(path)}-${vp.width}.jpg`, fullPage: true, type: 'jpeg', quality: 60 });

      const bytes = (await Promise.all(m.sizeJobs)).reduce((a, b) => a + b, 0);
      info.annotations.push({ type: 'weight', description: String(bytes) });
      void ORIGIN;
    });
  }
}
