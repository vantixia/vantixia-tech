import { readdirSync, readFileSync } from 'node:fs';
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
    // .rail__label: the edge rail's chapter names show beside their mark on hover and keyboard focus (css, Rebuild Phase 1)
    const always = 'script, style, noscript, template, .visually-hidden, .skip-link, .hp-field, .rail__label, .mo-mq__clone, .mo-mq.is-live li, .mo-cr__strip > span:not(:first-child)';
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

// Rules (Phase 2.3): the moments animate transform and opacity only. Their stylesheets may transition, animate and
// promote nothing else, and their scripts write no inline style but transform, opacity and custom properties.
test('rules: the moments animate transform and opacity only', () => {
  const dir = resolve(process.cwd(), 'js/moments');
  const ids = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  expect(ids.length).toBe(7);
  const bad: string[] = [];
  const allowed = (list: string) => list.split(/,(?![^(]*\))/).every((part) => /^(transform|opacity|none|all 0s)\b/.test(part.trim()));
  for (const id of ids) {
    const css = readFileSync(resolve(dir, id, 'moment.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/(?:^|[;{\s])transition:\s*([^;}]+)/g)) if (!allowed(m[1])) bad.push(`${id} css transition: ${m[1].trim()}`);
    for (const m of css.matchAll(/will-change:\s*([^;}]+)/g)) if (!allowed(m[1])) bad.push(`${id} css will-change: ${m[1].trim()}`);
    // a keyframes block may only set transform and opacity
    for (const m of css.matchAll(/@keyframes[^{]+\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g))
      for (const p of m[1].matchAll(/([a-z-]+)\s*:/g)) if (!['transform', 'opacity'].includes(p[1])) bad.push(`${id} keyframes property: ${p[1]}`);
    const js = readFileSync(resolve(dir, id, 'moment.js'), 'utf8');
    for (const m of js.matchAll(/\.style\.([a-zA-Z]+)\s*=/g)) if (!['transform', 'opacity', 'objectPosition'].includes(m[1])) bad.push(`${id} js style.${m[1]}`);
    for (const m of js.matchAll(/animate\(\[([^\]]*)\]/g))
      for (const p of m[1].matchAll(/([a-zA-Z]+)\s*:/g)) if (!['transform', 'opacity'].includes(p[1])) bad.push(`${id} js animate ${p[1]}`);
  }
  expect(bad).toEqual([]);
});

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
    // words in the ground's own colour are as hidden as transparent ones: every heading and line of a moment
    // stands at 3:1 or more on the nearest opaque ground behind it (a chapter inside a moment keeps its own tokens)
    const low = await page.evaluate(() => {
      const rgb = (c: string) => (c.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b]: number[]) => {
        const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const ground = (el: Element | null): number[] => {
        for (let n = el; n; n = n.parentElement) {
          const c = rgb(getComputedStyle(n).backgroundColor);
          if (c.length >= 3 && (c.length < 4 || c[3] > 0.9)) return c;
        }
        return [7, 9, 13];
      };
      return [...document.querySelectorAll('[data-moment] :is(h2, h3, p):not(.mo-cl__band *)')].flatMap((el) => {
        const a = lum(rgb(getComputedStyle(el).color)), b = lum(ground(el));
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        return ratio < 3 ? [`"${el.textContent!.trim().slice(0, 30)}" ${ratio.toFixed(2)}:1`] : [];
      });
    });
    expect(low).toEqual([]);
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
      // a split statement is still read whole (the word spans are aria-hidden; a visually hidden copy is read)
      expect(await page.locator('#m-wh').ariaSnapshot()).toContain('We design and build software, then an offensive security practice attacks it');
      expect(await page.locator('#m-lr h2').ariaSnapshot()).toContain('Founder Line Rises in Here');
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

  test('moments: building a moment moves nothing (counter-rolls keeps the figures\' height)', async ({ browser }) => {
    const heights: number[] = [];
    for (const javaScriptEnabled of [false, true]) {
      await inContext(browser, { viewport: { width: 1440, height: 900 }, javaScriptEnabled }, async (page) => {
        await openFixture(page);
        if (javaScriptEnabled) await ready(page);
        heights.push(await page.locator('[data-moment="counter-rolls"]').evaluate((el) => Math.round(el.getBoundingClientRect().height)));
      });
    }
    expect(heights[1]).toBe(heights[0]);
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
