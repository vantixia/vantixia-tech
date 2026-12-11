import { test, expect } from '@playwright/test';
import { check, monitor } from './helpers';

const NAV = [
  ['Services', '/services/'],
  ['How We Work', '/process/'],
  ['Engagements', '/engagements/'],
  ['Insights', '/insights/'],
  ['About', '/about/'],
  ['FAQ', '/faq/'],
] as const;

test.describe('desktop navigation', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const [label, href] of NAV) {
    test(`nav: header link ${label} reaches ${href} with aria-current=page`, async ({ page }) => {
      await page.goto('/');
      await page.locator('.site-nav').getByRole('link', { name: label, exact: true }).click();
      await page.waitForURL('**' + href);
      check('nav-reaches-page', new URL(page.url()).pathname === href, `url ${page.url()}`);
      const cur = await page.locator('.site-nav .nav-link[aria-current]').evaluateAll((els) =>
        els.map((e) => `${e.getAttribute('href')}=${e.getAttribute('aria-current')}`),
      );
      check('nav-aria-current', cur.length === 1 && cur[0] === `${href}=page`, `aria-current items: ${cur.join(', ') || 'none'}`);
    });
  }

  test('nav: brand, Start a Project, Vantixia Cybersecurity link attrs', async ({ page }) => {
    await page.goto('/about/');
    await page.locator('header .brand').click();
    await page.waitForURL(/\/$/);
    check('brand-home', new URL(page.url()).pathname === '/', page.url());
    await page.locator('.site-nav__actions .btn').click();
    await page.waitForURL('**/contact/');
    check('cta-contact', page.url().endsWith('/contact/'), page.url());
    const out = page.locator('.nav-out');
    check('nav-out-rel', /noopener/.test((await out.getAttribute('rel')) ?? ''), `rel=${await out.getAttribute('rel')}`);
  });

  test('nav: aria-current on child pages (service, article)', async ({ page }) => {
    for (const [p, parent] of [['/services/web-apps/', '/services/'], ['/insights/shipping-llm-features-safely/', '/insights/']]) {
      await page.goto(p);
      const v = await page.locator(`.site-nav .nav-link[href="${parent}"]`).getAttribute('aria-current');
      check('nav-aria-current-child', v === 'page' || v === 'true', `${p}: parent ${parent} aria-current=${v}`);
    }
  });

  test('nav: skip link moves to main content', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'WebKit Tab skips links by default (Safari keyboard-access setting)');
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.locator('.skip-link');
    check('skip-link-first-tab', await skip.evaluate((e) => e === document.activeElement), 'skip link not first focusable');
    const box = await skip.boundingBox();
    check('skip-link-visible-on-focus', !!box && box.y >= 0 && box.height > 0, JSON.stringify(box));
    await page.keyboard.press('Enter');
    check('skip-link-hash', new URL(page.url()).hash === '#main', page.url());
    await page.keyboard.press('Tab');
    const inMain = await page.evaluate(() => !!document.activeElement?.closest('main'));
    check('skip-link-focus-in-main', inMain, `next Tab landed on ${await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80))}`);
  });
});

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('menu opens and closes via button and Escape; aria-expanded and focus', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('[data-nav-toggle]');
    await expect(toggle).toBeVisible();
    check('menu-closed-initially', (await toggle.getAttribute('aria-expanded')) === 'false', 'initial aria-expanded');

    await toggle.click();
    check('menu-open-expanded', (await toggle.getAttribute('aria-expanded')) === 'true', 'after click');
    await expect(page.locator('.site-nav .nav-link').first()).toBeVisible();
    const f1 = await page.evaluate(() => document.activeElement?.closest('[data-nav]') !== null);
    check('menu-open-focus-in-nav', f1, 'focus did not move into nav');

    await toggle.click();
    check('menu-close-button', (await toggle.getAttribute('aria-expanded')) === 'false', 'after second click');
    check('menu-close-focus-toggle', await toggle.evaluate((e) => e === document.activeElement), 'focus not on toggle after close');

    await toggle.click();
    await page.keyboard.press('Escape');
    check('menu-escape-closes', (await toggle.getAttribute('aria-expanded')) === 'false', 'Escape did not close');
    check('menu-escape-focus-toggle', await toggle.evaluate((e) => e === document.activeElement), 'focus not on toggle after Escape');

    await toggle.click();
    await page.locator('.site-nav .nav-link', { hasText: 'FAQ' }).click();
    await page.waitForURL('**/faq/');
    check('menu-link-navigates', page.url().endsWith('/faq/'), page.url());
  });

  test('menu: aria-current on active item in mobile menu', async ({ page }) => {
    await page.goto('/faq/');
    await page.locator('[data-nav-toggle]').click();
    const v = await page.locator('.site-nav .nav-link[href="/faq/"]').getAttribute('aria-current');
    check('nav-aria-current', v === 'page', `aria-current=${v}`);
  });
});

test('nav: footer links resolve (smoke, status 200)', async ({ page, request }) => {
  await monitor(page);
  await page.goto('/');
  const hrefs = await page.locator('.site-footer a[href^="/"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')!));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const h of new Set(hrefs)) {
    const r = await request.get(h.split('#')[0]);
    check('footer-links', r.status() === 200, `${h} -> ${r.status()}`);
  }
});
