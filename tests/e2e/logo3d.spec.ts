import { test, expect, type Page } from '@playwright/test';

// The Home hero's 3D mark (js/logo3d.js): a canvas joins the 2D trace when WebGL is there,
// and nothing but the 2D trace exists under reduced motion.

const webglAvailable = (page: Page) =>
  page.evaluate(() => {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  });

test.describe('3D hero mark', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('logo3d: canvas takes over from the trace when WebGL is available', async ({ page, browserName }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.goto('/');
    test.skip(!(await webglAvailable(page)), `no WebGL in headless ${browserName}`);
    const canvas = page.locator('.hero__mark .hero__canvas');
    await expect(canvas).toHaveCount(1, { timeout: 15_000 });
    await expect(canvas).toHaveClass(/is-live/, { timeout: 15_000 });
    // Decorative: inside the aria-hidden figure, absolutely placed, scroll stays native
    const info = await canvas.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        hidden: el.closest('[aria-hidden="true"]') !== null,
        position: cs.position,
        touchAction: cs.touchAction,
      };
    });
    expect(info).toEqual({ hidden: true, position: 'absolute', touchAction: 'pan-y' });
    // The 2D lines fade out under the canvas; the guides stay
    await expect
      .poll(() => page.locator('.v-trace--hero').evaluate((el) => Number(getComputedStyle(el).opacity)), { timeout: 5_000 })
      .toBeLessThan(0.05);
    expect(await page.locator('.v-trace__layer--guides').evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
});

test.describe('3D hero mark, reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('logo3d: reduced motion keeps the 2D trace only', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'script') scripts.push(new URL(r.url()).pathname);
    });
    await page.goto('/');
    await page.waitForLoadState('load');
    await page.waitForTimeout(3_000);
    await expect(page.locator('.hero__canvas')).toHaveCount(0);
    await expect(page.locator('.v-trace--hero')).toBeVisible();
    expect(await page.locator('.v-trace--hero').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    expect(scripts.filter((p) => p.includes('logo3d') || p.includes('/vendor/ogl/'))).toEqual([]);
  });
});
