import { expect, test } from '@playwright/test';
import { ORIGIN } from './helpers';

// The parallax and split layers on Home travel past the right edge of the screen. The document must never report a
// scroll width wider than the viewport, at any scroll position (the hero mark reached 1459px at 1440).
for (const path of ['/', '/about/', '/services/']) {
  test(`${path} never scrolls sideways while the wheel moves down the page (1440, first screens)`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(ORIGIN + path, { waitUntil: 'load' });
    await page.waitForTimeout(3500); // the mark starts at 3 s
    const height = Math.min(1600, await page.evaluate(() => document.documentElement.scrollHeight));
    let widest = 0;
    for (let y = 0; y < height; y += 90) {
      await page.mouse.wheel(0, 90);
      await page.waitForTimeout(60);
      widest = Math.max(widest, await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
    }
    expect(widest).toBe(0);
  });
}
