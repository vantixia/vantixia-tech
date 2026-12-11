import { test } from '@playwright/test';
import { check } from './helpers';

test.use({ viewport: { width: 1440, height: 900 } });

// Playwright's WebKit build follows Safari's default of skipping links when tabbing, so a link-only
// keyboard path cannot be exercised there. Harness limitation, not a site result.
test.beforeEach(({ browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit Tab skips links by default (Safari keyboard-access setting)');
});

test('keyboard: tab through Home header, CTA and footer with visible focus ring', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const stops: { desc: string; zone: string; ring: boolean; detail: string }[] = [];
  for (let i = 0; i < 90; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const ow = parseFloat(cs.outlineWidth) || 0;
      const outline = cs.outlineStyle !== 'none' && ow > 0 && cs.outlineColor !== 'rgba(0, 0, 0, 0)';
      const focusedShadow = cs.boxShadow;
      // Compare against the same element unfocused so decorative shadows do not count as a ring.
      el.blur();
      const shadowUnfocused = getComputedStyle(el).boxShadow;
      el.focus();
      const shadow = focusedShadow !== 'none' && focusedShadow !== shadowUnfocused;
      // Whole-row links (post and service lists) draw the ring on the row via :has() instead.
      const row = el.closest('.post-item, .service-index__item');
      const rowCs = row ? getComputedStyle(row) : null;
      const rowRing = !!rowCs && rowCs.outlineStyle !== 'none' && (parseFloat(rowCs.outlineWidth) || 0) > 0;
      const zone = el.closest('header') ? 'header' : el.closest('footer') ? 'footer' : el.closest('main') ? 'main' : 'other';
      const isCta = zone === 'main' && el.classList.contains('btn');
      return {
        desc: `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}"`,
        zone: isCta ? 'cta' : zone,
        ring: outline || shadow || rowRing,
        detail: `outline=${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}; shadow=${focusedShadow.slice(0, 40)} (unfocused ${shadowUnfocused.slice(0, 20)})`,
      };
    });
    if (s) stops.push(s);
    if (s?.zone === 'footer' && stops.filter((x) => x.zone === 'footer').length > 20) break;
  }
  const zones = new Set(stops.map((s) => s.zone));
  check('kb-reaches-header', zones.has('header'), `zones ${[...zones]}`);
  check('kb-reaches-cta', zones.has('cta'), `zones ${[...zones]}`);
  check('kb-reaches-footer', zones.has('footer'), `zones ${[...zones]}`);
  const bad = stops.filter((s) => !s.ring);
  check('kb-focus-ring', bad.length === 0, bad.map((b) => `${b.desc} [${b.zone}] ${b.detail}`).join(' || '));
});
