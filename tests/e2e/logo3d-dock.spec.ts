import { test, expect, type Page } from '@playwright/test';

// Phase 4: the 3D mark docks into "Built, Then Broken" (js/logo3d.js stage API). One canvas, one WebGL
// context for the whole journey; the canvas moves between the hero figure and the pinned sequence's figure,
// shows one stage per step, parks (no frames) once the chapter is behind, and docks back on the way up.

test.use({ viewport: { width: 1440, height: 900 } });

const STAGES = ['sketch', 'build', 'test', 'attack', 'release'];

async function instrument(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    // Distinct WebGL contexts made by the page (a second getContext on one canvas returns the same one)
    w.__made = new Set();
    w.__probing = false;
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: any[]) {
      const ctx = (get as any).call(this, type, ...rest);
      if (ctx && /webgl/.test(type) && !w.__probing) w.__made.add(ctx);
      return ctx;
    } as any;
    w.__frames = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb: FrameRequestCallback) => {
      if (cb && cb.name === 'frame') w.__frames++;
      return raf(cb);
    };
  });
}

const webgl = (page: Page) =>
  page.evaluate(() => {
    (window as any).__probing = true;
    const c = document.createElement('canvas');
    const ok = !!(c.getContext('webgl2') || c.getContext('webgl'));
    (window as any).__probing = false;
    return ok;
  });

/** Scroll (instantly) to a fraction of the pinned sequence's travel. */
const toSequence = (page: Page, p: number) =>
  page.evaluate((fraction) => {
    const s = document.querySelector('[data-sequence]') as HTMLElement;
    const stage = s.querySelector('.sequence__stage') as HTMLElement;
    const top = s.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + fraction * (s.offsetHeight - stage.offsetHeight), behavior: 'instant' });
  }, p);

const frames = (page: Page) => page.evaluate(() => (window as any).__frames as number);

async function live(page: Page) {
  await page.goto('/');
  test.skip(!(await webgl(page)), 'no WebGL in this headless browser');
  await page.waitForSelector('.hero__canvas.is-live', { timeout: 20_000 });
}

test('dock: one WebGL context for the whole journey, the canvas moves hero to sequence to hero', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await instrument(page);
  await live(page);
  const host = () => page.locator('.hero__canvas').evaluate((el) => (el.closest('.sequence__figure') ? 'sequence' : el.closest('.hero__mark') ? 'hero' : 'other'));
  expect(await host()).toBe('hero');
  await toSequence(page, 0.1);
  await expect.poll(host).toBe('sequence');
  await toSequence(page, 0.95);
  await page.locator('#ch-build').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(host).toBe('hero');
  expect(await page.locator('.hero__canvas').count()).toBe(1);
  expect(await page.evaluate(() => (window as any).__made.size)).toBe(1);
  expect(errors).toEqual([]);
});

test('dock: each pinned step shows its stage', async ({ page }) => {
  await instrument(page);
  await live(page);
  for (let i = 0; i < STAGES.length; i++) {
    await toSequence(page, (i + 0.5) / STAGES.length);
    await expect(page.locator('[data-sequence]')).toHaveAttribute('data-step', String(i + 1));
    await expect(page.locator('.hero__canvas')).toHaveAttribute('data-stage', STAGES[i]);
  }
  // The 2D figure steps aside while the 3D mark is the picture
  await expect.poll(() => page.locator('.v-trace--seq').evaluate((el) => Number(getComputedStyle(el).opacity))).toBeLessThan(0.05);
});

test('dock: parked behind the chapter (no frames), docks back on the way up', async ({ page }) => {
  await instrument(page);
  await live(page);
  await toSequence(page, 0.5);
  await expect.poll(() => page.locator('.hero__canvas').evaluate((el) => !!el.closest('.sequence__figure'))).toBe(true);
  await page.locator('#ch-proof').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const a = await frames(page);
  await page.waitForTimeout(1500);
  expect((await frames(page)) - a).toBe(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => page.locator('.hero__canvas').evaluate((el) => !!el.closest('.hero__mark'))).toBe(true);
  await page.waitForTimeout(500);
  const b = await frames(page);
  await page.waitForTimeout(800);
  expect((await frames(page)) - b).toBeGreaterThan(5);
});

test('dock: context loss while docked leaves the stage-driven 2D figure', async ({ page }) => {
  await instrument(page);
  await live(page);
  await toSequence(page, 0.5);
  await expect.poll(() => page.locator('.hero__canvas').evaluate((el) => !!el.closest('.sequence__figure'))).toBe(true);
  await page.evaluate(() => {
    const c = document.querySelector('.hero__canvas') as HTMLCanvasElement;
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  });
  await expect(page.locator('.hero__canvas')).toHaveCount(0);
  await expect.poll(() => page.locator('.v-trace--seq').evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  await expect(page.locator('[data-sequence]')).toHaveAttribute('data-step', '3');
});

test.describe('dock, reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('dock: no canvas, the 2D figure is shown', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(4_500);
    await expect(page.locator('.hero__canvas')).toHaveCount(0);
    expect(await page.locator('.v-trace--seq').evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  });
});

test('dock: without WebGL nothing loads and the stage-driven 2D figure stays', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: any[]) {
      return /webgl/.test(type) ? null : (get as any).call(this, type, ...rest);
    } as any;
  });
  const scripts: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push(new URL(r.url()).pathname);
  });
  await page.goto('/');
  await page.waitForTimeout(5_000);
  await expect(page.locator('.hero__canvas')).toHaveCount(0);
  await toSequence(page, 0.7);
  await expect(page.locator('[data-sequence]')).toHaveAttribute('data-step', '4');
  expect(await page.locator('.v-trace--seq').evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  expect(scripts.filter((p) => p.includes('logo3d') || p.includes('/vendor/ogl/'))).toEqual([]);
});

test.describe('dock, phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('dock: the sequence is not pinned on a phone, so the mark stays in the hero', async ({ page }) => {
    await instrument(page);
    await page.goto('/');
    // On a phone the mark sits under the text; its draw (and so the 3D handover) waits until it is in view
    await page.locator('.hero__mark').scrollIntoViewIfNeeded();
    await page.waitForSelector('.hero__canvas.is-live', { timeout: 20_000 });
    await page.locator('#ch-built').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect(await page.locator('.hero__canvas').evaluate((el) => !!el.closest('.hero__mark'))).toBe(true);
    await expect(page.locator('[data-sequence]')).not.toHaveAttribute('data-step', /.*/);
    expect(await page.locator('.v-trace--seq').evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  });
});
