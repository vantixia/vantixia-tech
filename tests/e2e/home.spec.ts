import { expect, test } from '@playwright/test';
import { ORIGIN } from './helpers';

// The Home page as twelve chapters (rebuild design doc section 6). Order, ground and name of each chapter; the edge rail
// carries one link per chapter; every chapter stays within two screens at 1440x900 (the pinned one is the exception: it holds
// the screen while five stages play, so it may be taller by its pin).
const CHAPTERS: { id: string; ground: 'ink' | 'paper'; pinned?: boolean }[] = [
  { id: 'ch-hero', ground: 'ink' },
  { id: 'ch-statement', ground: 'ink' },
  { id: 'ch-cves', ground: 'ink' },
  { id: 'ch-built', ground: 'ink', pinned: true },
  { id: 'ch-build', ground: 'paper' },
  { id: 'ch-difference', ground: 'ink' },
  { id: 'ch-stages', ground: 'paper' },
  { id: 'ch-proof', ground: 'ink' },
  { id: 'ch-engage', ground: 'paper' },
  { id: 'ch-founder', ground: 'ink' },
  { id: 'ch-questions', ground: 'paper' },
  { id: 'ch-close', ground: 'ink' },
];

test.describe('home: chapters', () => {
  test('twelve chapters in order, each on its ground, one h1, and a rail link for each', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => document.documentElement.dataset.chapters === 'ready');
    const found = await page.evaluate(() =>
      [...document.querySelectorAll('main > [data-chapter]')].map((s) => ({ id: s.id, ground: (s as HTMLElement).dataset.chapter })),
    );
    expect(found).toEqual(CHAPTERS.map((c) => ({ id: c.id, ground: c.ground })));
    expect(await page.locator('h1').count()).toBe(1);
    const rail = await page.locator('[data-rail] a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).hash.slice(1)));
    expect(rail).toEqual(CHAPTERS.map((c) => c.id));
    // every chapter is named by a heading
    for (const c of CHAPTERS) expect(await page.locator(`#${c.id} :is(h1, h2)`).count(), c.id).toBeGreaterThan(0);
  });

  test('each chapter is one or two screens tall at 1440x900', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForFunction(() => document.documentElement.dataset.chapters === 'ready');
    const heights = await page.evaluate(() =>
      [...document.querySelectorAll('main > [data-chapter]')].map((s) => ({ id: s.id, h: s.getBoundingClientRect().height })),
    );
    const tooTall = heights.filter((x) => x.h > 2 * 900 + 1 && !CHAPTERS.find((c) => c.id === x.id)?.pinned);
    expect(tooTall).toEqual([]);
  });

  for (const width of [1440, 1024, 768, 390, 320]) {
    test(`no horizontal overflow @${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/', { waitUntil: 'load' });
      await page.waitForFunction(() => document.documentElement.dataset.chapters === 'ready');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test('the header takes the ground of the chapter under it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForFunction(() => document.documentElement.dataset.chapters === 'ready');
    for (const c of CHAPTERS.filter((x) => !x.pinned)) {
      await page.evaluate((id) => {
        const el = document.getElementById(id)!;
        scrollTo({ top: el.getBoundingClientRect().top + scrollY - 8, behavior: 'instant' });
      }, c.id);
      await page.waitForTimeout(160);
      expect(await page.evaluate(() => document.documentElement.dataset.theme), c.id).toBe(c.ground);
    }
  });
});

test.describe('home: content', () => {
  test('the proof figures are the three real facts', async ({ page }) => {
    await page.goto('/');
    const figs = await page.locator('#ch-proof [data-count]').evaluateAll((els) => els.map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim()));
    expect(figs).toEqual(['7', '9', '10+']);
  });

  test('the CVE strip links the seven published CVEs, none of them focusable twice', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => document.documentElement.dataset.momentsReady !== undefined);
    const ids = await page.locator('#ch-cves a:not([inert] a)').evaluateAll((as) => as.map((a) => a.querySelector('.cve-list__id')?.textContent?.trim()));
    expect(ids).toEqual([
      'CVE-2026-100682', 'CVE-2026-109962', 'CVE-2026-124428', 'CVE-2026-137522', 'CVE-2026-137961', 'CVE-2026-137963', 'CVE-2026-137964',
    ]);
    // the clone the marquee loops is hidden from assistive tech and cannot be tabbed to
    const clone = await page.locator('#ch-cves .mo-mq__clone').evaluateAll((els) => els.map((e) => ({ hidden: e.getAttribute('aria-hidden'), inert: (e as HTMLElement).inert })));
    for (const c of clone) expect(c).toEqual({ hidden: 'true', inert: true });
  });

  test('the three moments Home needs mount, and no other', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => document.documentElement.dataset.momentsReady !== undefined);
    const ids = await page.evaluate(() => [...document.querySelectorAll('[data-moment]')].map((e) => (e as HTMLElement).dataset.moment));
    expect(ids).toEqual(['word-highlight', 'marquee-row', 'counter-rolls']);
  });

  test('JavaScript off: every chapter heading is on the page and visible', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL: ORIGIN, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto('/');
    for (const c of CHAPTERS) {
      const h = page.locator(`#${c.id} :is(h1, h2)`).first();
      await expect(h, c.id).toBeVisible();
    }
    await context.close();
  });

  test('reduced motion: the Built, Then Broken chapter is a plain list of five stages', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', baseURL: ORIGIN, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'ready');
    await expect(page.locator('#ch-built [data-step]')).toHaveCount(5);
    for (const step of await page.locator('#ch-built [data-step]').all()) await expect(step).toBeVisible();
    expect(await page.locator('#ch-built.is-pinned').count()).toBe(0);
    await context.close();
  });
});
