import { expect, test } from '@playwright/test';
import { SITEMAP_PATHS } from './helpers';

// Typography follows vantixia.in (docs/reference/vantixia-in-typography.md). Uppercase headings must wrap cleanly
// on the narrowest phones, the right families must render, and the retired fonts must never load.
const PATHS = [...SITEMAP_PATHS, '/404.html'];

for (const width of [320, 390]) {
  test(`type: no overflow from uppercase headings @${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const faults: string[] = [];
    for (const path of PATHS) {
      await page.goto(path, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(() => {
        const iw = innerWidth;
        const h1 = document.querySelector('h1');
        const box = h1?.getBoundingClientRect();
        // a word wider than its line spills out of the h1's own box even when the page does not scroll sideways
        const spill = h1 ? h1.scrollWidth > h1.clientWidth + 1 : false;
        return { sw: document.documentElement.scrollWidth, iw, right: box ? Math.round(box.right) : 0, spill };
      });
      if (r.sw > r.iw) faults.push(`${path}: page scrollWidth ${r.sw} > ${r.iw}`);
      if (r.right > r.iw) faults.push(`${path}: h1 right edge ${r.right} > ${r.iw}`);
      if (r.spill) faults.push(`${path}: h1 text spills its box`);
    }
    expect(faults).toEqual([]);
  });
}

test('type: families, weights and casing follow the vantixia.in spec', async ({ page }) => {
  const fontRequests: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/fonts/')) fontRequests.push(new URL(r.url()).pathname); });
  await page.goto('/', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const s = await page.evaluate(() => {
    const cs = (sel: string) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const c = getComputedStyle(el);
      return { family: c.fontFamily, weight: c.fontWeight, transform: c.textTransform, size: c.fontSize };
    };
    return {
      body: cs('body'),
      h1: cs('h1'),
      h2: cs('main h2'),
      btn: cs('.btn'),
      nav: cs('.nav-link'),
      wordmark: cs('.brand__word'),
      eyebrow: cs('.eyebrow, .section-label'),
      loaded: {
        display700: document.fonts.check('700 16px "Chakra Petch"'),
        body400: document.fonts.check('400 16px "IBM Plex Sans"'),
      },
    };
  });
  expect(s.body?.family).toMatch(/^"?IBM Plex Sans"?/);
  expect(s.h1?.family).toMatch(/^"?Chakra Petch"?/);
  expect(s.h1?.weight).toBe('700');
  expect(s.h1?.transform).toBe('uppercase');
  expect(s.h2?.family).toMatch(/^"?Chakra Petch"?/);
  expect(s.btn?.family).toMatch(/^"?Chakra Petch"?/);
  expect(s.btn?.transform).toBe('uppercase');
  expect(s.nav?.transform).toBe('uppercase');
  expect(s.wordmark?.family).toMatch(/^Orbitron/);
  expect(s.eyebrow?.family).toMatch(/^"?IBM Plex Mono"?/);
  expect(s.eyebrow?.transform).toBe('uppercase');
  expect(s.loaded).toEqual({ display700: true, body400: true });
  expect(fontRequests.filter((u) => /newsreader|instrument-sans/.test(u))).toEqual([]);
});

test('type: heading source text stays Title Case (uppercase is CSS only)', async ({ page }) => {
  await page.goto('/about/');
  const text = await page.locator('h1').evaluate((el) => el.textContent?.trim() ?? '');
  expect(text).not.toBe(text.toUpperCase());
});
