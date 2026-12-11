import { test, expect } from '@playwright/test';
import { check, scrollThrough } from './helpers';

test.describe('reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  for (const path of ['/', '/services/web-apps/']) {
    test(`reduced-motion: content visible immediately on ${path}`, async ({ page }) => {
      await page.goto(path);
      // No scrolling: everything must already be visible.
      const r = await page.evaluate(() => {
        const out: string[] = [];
        document.querySelectorAll('[data-reveal], .is-pending').forEach((el) => {
          const cs = getComputedStyle(el);
          if (el.classList.contains('is-pending') || cs.opacity === '0' || cs.visibility === 'hidden')
            out.push(`${el.tagName.toLowerCase()}.${el.className} opacity=${cs.opacity}`);
        });
        return { out, count: document.querySelectorAll('[data-reveal]').length };
      });
      check('reduced-motion-visible', r.out.length === 0, r.out.join(' | '));
      // The site clamps durations to 0.01ms under reduced motion; count only perceptible ones (>50ms).
      const anim = await page.evaluate(() =>
        document.getAnimations().filter((a) => a.playState === 'running' && Number(a.effect?.getComputedTiming().duration ?? 0) > 50).length,
      );
      check('reduced-motion-no-running-animations', anim === 0, `${anim} running animations over 50ms`);
      await scrollThrough(page);
      await expect(page.locator('h1')).toBeVisible();
    });
  }
});

test.describe('404', () => {
  for (const p of ['/this-page-does-not-exist/', '/nope.html', '/services/nothing-here/']) {
    test(`404: ${p} serves the 404 page`, async ({ page }) => {
      const resp = await page.goto(p);
      check('404-status', resp?.status() === 404, `status ${resp?.status()}`);
      const body = (await page.locator('main').innerText()).toLowerCase();
      check('404-content', /not found|404|can.t find|couldn.t find/.test(body + (await page.title()).toLowerCase()), body.slice(0, 120));
      check('404-has-home-link', (await page.locator('main a[href="/"]').count()) > 0, 'no link home in main');
      check('404-single-h1', (await page.locator('h1').count()) === 1, 'h1 count');
    });
  }
});
