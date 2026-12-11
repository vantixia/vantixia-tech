import { test, expect } from '@playwright/test';
import { SITEMAP_PATHS, check } from './helpers';

// body has overflow-x: hidden as a safety net, so real overflow would be clipped silently.
// Measure with the clip lifted (WCAG 1.4.10 at 320 CSS px).
test('reflow: no page is wider than a 320px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const p of SITEMAP_PATHS) {
    await page.goto(p);
    const r = await page.evaluate(() => {
      document.body.style.overflowX = 'visible';
      return { sw: document.documentElement.scrollWidth, iw: window.innerWidth };
    });
    check('reflow-320', r.sw <= r.iw, `${p}: scrollWidth ${r.sw} > ${r.iw}`);
  }
});

// The ring on whole-row links is drawn on the row via :has(); the link itself must keep
// a visible outline wherever the row does not get one.
test('focus ring: row links show a visible focus indicator', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/insights/');
  const link = page.locator('.post-item__link').first();
  if (browserName === 'webkit') {
    // WebKit Tab skips links by default (Safari keyboard-access setting). A key press still puts the
    // page in keyboard modality, so focusing the link afterwards matches :focus-visible as Tab would.
    await page.keyboard.press('Shift');
    await link.focus();
  } else {
    await link.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
  }
  check('focus-ring-keyboard-modality', await link.evaluate((a) => a.matches(':focus-visible')), 'link is not :focus-visible');
  const ring = await link.evaluate((a) => {
    const row = a.closest('.post-item') as HTMLElement;
    return getComputedStyle(row).outlineStyle !== 'none' || getComputedStyle(a).outlineStyle !== 'none';
  });
  check('focus-ring-row-link', ring, 'no outline on the post row or its link');
  await expect(link).toBeFocused();
});
