import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Browser, type BrowserContextOptions, type Page } from '@playwright/test';
import { ORIGIN, SITEMAP_PATHS } from './helpers';

// js/motion.js and the moments (js/moments): nothing that carries words waits to be revealed. Every text is
// visible on load without scrolling (what a full-page capture shows), after a scroll through and back, under
// reduced motion and with JavaScript off. The only words a live moment holds back are its own scrubbed states
// near the screen (a closed step of pinned-chapters), never a section nobody is looking at.
const FIXTURE = readFileSync(resolve(process.cwd(), 'tests/e2e/fixtures/moments.html'), 'utf8');
const FIXTURE_URL = `${ORIGIN}/__fixture/moments.html`;
const PAGES = [...SITEMAP_PATHS, '/404.html'];

/** Every rendered element with its own text whose opacity (with its ancestors') is below half (dimmed is not hidden), that is
 *  visibility: hidden, or that sits wholly outside a clipping ancestor. `skip` names allowed exceptions. */
function hiddenText(page: Page, skip = '') {
  return page.evaluate((skip) => {
    // .hp-field: the contact form's honeypot, off screen on purpose (people never see it, bots fill it)
    const always = 'script, style, noscript, template, .visually-hidden, .skip-link, .hp-field, .mo-mq__clone, .mo-mq.is-live li, .mo-cr__strip > span:not(:first-child)';
    const out: string[] = [];
    const owners = new Set<Element>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const t = walker.currentNode;
      if (t.textContent && t.textContent.trim() && t.parentElement) owners.add(t.parentElement);
    }
    for (const el of owners) {
      if (el.closest(skip ? `${always}, ${skip}` : always)) continue;
      if (!el.getClientRects().length) continue; // not rendered by design (a closed menu)
      let opacity = 1;
      for (let n: Element | null = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
      const r = el.getBoundingClientRect();
      let clipped = false;
      for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (!/hidden|clip/.test(cs.overflowX + cs.overflowY)) continue;
        const a = n.getBoundingClientRect();
        if (r.bottom <= a.top + 1 || r.top >= a.bottom - 1 || r.right <= a.left + 1 || r.left >= a.right - 1) {
          clipped = true;
          break;
        }
      }
      // a cover drawn over the words by the element's own pseudo-element (the retired heading wipe)
      const covered = ['::before', '::after'].some((pseudo) => {
        const ps = getComputedStyle(el, pseudo);
        return ps.content !== 'none' && ps.position === 'absolute' && parseFloat(ps.opacity) > 0.01 &&
          !/rgba\(0, 0, 0, 0\)|transparent/.test(ps.backgroundColor) && ps.transform !== 'matrix(0, 0, 0, 1, 0, 0)' &&
          parseFloat(ps.width) >= r.width * 0.5 && parseFloat(ps.height) >= r.height * 0.5;
      });
      if (opacity < 0.5 || getComputedStyle(el).visibility === 'hidden' || clipped || covered)
        out.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${[...el.classList].join('.')} "${el.textContent!.trim().slice(0, 40)}" opacity ${opacity.toFixed(2)}${clipped ? ' clipped' : ''}${covered ? ' covered' : ''}`);
    }
    return out;
  }, skip);
}

async function openFixture(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route(FIXTURE_URL, (r) => r.fulfill({ body: FIXTURE, contentType: 'text/html' }));
  await page.goto(FIXTURE_URL, { waitUntil: 'networkidle' });
  return errors;
}

const ready = (page: Page) => page.waitForFunction(() => document.documentElement.dataset.momentsReady !== undefined);

async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.6;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 140));
    }
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 400));
    scrollTo({ top: 0, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 600));
  });
}

async function inContext(browser: Browser, options: BrowserContextOptions, fn: (page: Page) => Promise<void>) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  try {
    await fn(page);
  } finally {
    await context.close();
  }
}

test.describe('motion layer', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'one engine is enough for the visibility sweep; Phase 6 widens it');

  test('moments: all seven mount and nothing waits hidden at rest, before and after a scroll through', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = await openFixture(page);
    await ready(page);
    const mounted = await page.evaluate(() => [...document.querySelectorAll('[data-moment]')].map((el) => `${(el as HTMLElement).dataset.moment}:${(el as HTMLElement).dataset.momentMounted || 'no'}`));
    expect(mounted).toEqual(['word-highlight:1', 'marquee-row:1', 'pinned-chapters:1', 'counter-rolls:1', 'line-carries-colour:1', 'lines-rise:1', 'closing-lift:1']);
    await page.waitForTimeout(2800); // past the loader's 2.5 s safety mark
    // a live pinned-chapters holds its closed steps' lines folded: that is the moment itself
    const live = '[data-moment="pinned-chapters"].is-live .mo-pc__step:not(.is-on) p';
    expect(await hiddenText(page, live)).toEqual([]);
    await scrollThrough(page);
    expect(await hiddenText(page, live)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('moments: reduced motion shows every moment in its finished state', async ({ browser }) => {
    await inContext(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, async (page) => {
      const errors = await openFixture(page);
      await ready(page);
      const still = await page.evaluate(() => [...document.querySelectorAll('[data-moment]')].map((el) => (el as HTMLElement).dataset.momentStill));
      expect(still.every((s) => s === 'reduced')).toBe(true);
      expect(await hiddenText(page)).toEqual([]);
      expect(await page.evaluate(() => document.querySelector('[data-moment="pinned-chapters"]')!.classList.contains('is-live'))).toBe(false);
      expect(errors).toEqual([]);
    });
  });

  test('moments: a phone keeps every moment but word-highlight still, and shows every text', async ({ browser }) => {
    await inContext(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page) => {
      await openFixture(page);
      await ready(page);
      const still = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-moment]')].map((el) => [(el as HTMLElement).dataset.moment, (el as HTMLElement).dataset.momentStill || 'live'])));
      expect(still['word-highlight']).toBe('live');
      expect(Object.entries(still).filter(([id]) => id !== 'word-highlight').every(([, s]) => s === 'phone')).toBe(true);
      await page.waitForTimeout(2800);
      expect(await hiddenText(page)).toEqual([]);
    });
  });

  test('moments: with JavaScript off every text is there and visible', async ({ browser }) => {
    await inContext(browser, { viewport: { width: 1440, height: 900 }, javaScriptEnabled: false }, async (page) => {
      await openFixture(page);
      expect(await page.locator('h2').count()).toBe(5);
      expect(await hiddenText(page)).toEqual([]);
    });
  });

  test('every page: no text waits hidden on load (a full-page capture), with motion and with reduced motion', async ({ browser }) => {
    test.setTimeout(240_000);
    const problems: string[] = [];
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      await inContext(browser, { viewport: { width: 1440, height: 900 }, reducedMotion }, async (page) => {
        for (const path of PAGES) {
          await page.goto(ORIGIN + path, { waitUntil: 'networkidle' });
          await page.waitForFunction(() => document.documentElement.dataset.motion === 'ready');
          await page.waitForTimeout(1200); // the hero draws and fades settle (about 0.9 s)
          for (const h of await hiddenText(page)) problems.push(`${reducedMotion} ${path}: ${h}`);
        }
      });
    }
    expect(problems).toEqual([]);
  });

  test('every page: with JavaScript off every text is visible', async ({ browser }) => {
    test.setTimeout(180_000);
    const problems: string[] = [];
    await inContext(browser, { viewport: { width: 1440, height: 900 }, javaScriptEnabled: false }, async (page) => {
      for (const path of PAGES) {
        await page.goto(ORIGIN + path, { waitUntil: 'load' });
        for (const h of await hiddenText(page)) problems.push(`${path}: ${h}`);
      }
    });
    expect(problems).toEqual([]);
  });
});
