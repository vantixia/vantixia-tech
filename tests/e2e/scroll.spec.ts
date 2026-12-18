import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { ORIGIN } from './helpers';

// js/scroll.js: Lenis smooths the wheel on fine-pointer desktops only (never on touch, never under reduced
// motion), and nothing native breaks: keyboard scrolling, anchor links, focus moves and find-in-page.
const FIXTURE = readFileSync(resolve(process.cwd(), 'tests/e2e/fixtures/scroll.html'), 'utf8');
const URL_ = `${ORIGIN}/__fixture/scroll.html`;

async function open(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route(URL_, (r) => r.fulfill({ body: FIXTURE, contentType: 'text/html' }));
  await page.goto(URL_, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.documentElement.dataset.scroll !== undefined);
  return errors;
}

const y = (page: Page) => page.evaluate(() => Math.round(scrollY));
const maxY = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
/** Wait until the page has stopped moving (two equal readings 150ms apart). */
async function settle(page: Page) {
  let last = -1;
  for (let i = 0; i < 40; i++) {
    const now = await page.evaluate(() => scrollY);
    if (now === last) return now;
    last = now;
    await page.waitForTimeout(150);
  }
  return last;
}
const topOf = (page: Page, id: string) => page.evaluate((id) => Math.round(document.getElementById(id)!.getBoundingClientRect().top), id);

// Wheel, find-in-page and isMobile contexts are Chromium features; the other engines get the same code untested here.
test.skip(({ browserName }) => browserName !== 'chromium', 'wheel, find-in-page and isMobile checks run in Chromium');

test.describe('scroll engine', () => {
  test('scroll: Lenis waits for the first wheel on a fine-pointer desktop, then the wheel glides', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = await open(page);
    expect(await page.evaluate(() => document.documentElement.dataset.scroll)).toBe('smooth');
    // nothing of Lenis runs during page load: no classes on <html> until a wheel
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => document.documentElement.classList.contains('lenis'))).toBe(false);
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 100);
    await page.waitForFunction(() => document.documentElement.classList.contains('lenis'));
    const start = await settle(page);
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(60);
    const early = await y(page);
    const end = await settle(page);
    // interpolated: part way after a frame or two, then the whole distance
    expect(early).toBeLessThan(end);
    expect(end - start).toBeGreaterThan(700);
    expect(errors).toEqual([]);
  });

  test('scroll: keyboard scrolling (Space, Page Down, End, Home) still works', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('#h-top').click();
    await page.keyboard.press('PageDown');
    expect(await settle(page)).toBeGreaterThan(300);
    await page.keyboard.press('Space');
    const afterSpace = await settle(page);
    expect(afterSpace).toBeGreaterThan(900);
    await page.keyboard.press('End');
    expect(await settle(page)).toBeGreaterThanOrEqual((await maxY(page)) - 2);
    await page.keyboard.press('Home');
    expect(await settle(page)).toBe(0);
  });

  test('scroll: an anchor link lands on its target, even mid-glide', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('#to-far').click();
    await settle(page);
    expect(Math.abs(await topOf(page, 'ch-far'))).toBeLessThan(120);
    expect(await page.evaluate(() => location.hash)).toBe('#ch-far');
    // a wheel glide under way, then a link: the link wins and Lenis does not pull the page back
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await settle(page);
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 10); // the first wheel starts Lenis
    await page.waitForFunction(() => document.documentElement.classList.contains('lenis'));
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(40);
    await page.evaluate(() => (document.getElementById('to-near') as HTMLAnchorElement).click());
    await settle(page);
    expect(Math.abs(await topOf(page, 'ch-near'))).toBeLessThan(120);
  });

  test('scroll: focus moves and find-in-page scroll natively and stay put', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await page.locator('#far-link').focus();
    const focused = await settle(page);
    expect(focused).toBeGreaterThan(1000);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await settle(page);
    const found = await page.evaluate(() => (window as unknown as { find: (s: string) => boolean }).find('zanzibar needle phrase'));
    expect(found).toBe(true);
    const after = await settle(page);
    expect(after).toBeGreaterThan(1000);
    await page.waitForTimeout(500);
    expect(await y(page)).toBe(after);
  });
});

async function nativeIn(browser: Browser, options: Parameters<Browser['newContext']>[0]) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await open(page);
  const result = await page.evaluate(() => ({
    scroll: document.documentElement.dataset.scroll,
    lenis: document.documentElement.classList.contains('lenis'),
  }));
  await context.close();
  return result;
}

test('scroll: touch devices keep native scroll', async ({ browser }) => {
  expect(await nativeIn(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).toEqual({ scroll: 'native', lenis: false });
});

test('scroll: reduced motion keeps native scroll', async ({ browser }) => {
  expect(await nativeIn(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })).toEqual({ scroll: 'native', lenis: false });
});
