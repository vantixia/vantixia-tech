import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { ORIGIN } from './helpers';

// js/chapters.js: the header takes the theme of the chapter beneath it (html[data-theme]), compacts after the first
// chapter, and the edge rail marks the current chapter and moves focus to a chapter's heading.
const FIXTURE = readFileSync(resolve(process.cwd(), 'tests/e2e/fixtures/chapters.html'), 'utf8');
const URL_ = `${ORIGIN}/__fixture/chapters.html`;

async function open(page: Page, width = 1440) {
  await page.setViewportSize({ width, height: 900 });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route(URL_, (r) => r.fulfill({ body: FIXTURE, contentType: 'text/html' }));
  await page.goto(URL_, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.documentElement.dataset.chapters === 'ready');
  return errors;
}

// Scroll so a chapter's top sits just under the header's bottom edge, then let the observers report.
async function scrollToChapter(page: Page, id: string, offset = 40) {
  await page.evaluate(({ id, offset }) => {
    const header = document.querySelector('[data-header]')!.getBoundingClientRect();
    const top = document.getElementById(id)!.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top - header.height + offset, behavior: 'instant' });
  }, { id, offset });
  await page.waitForTimeout(250);
}

const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);

test('chapters: the header theme flips at chapter boundaries', async ({ page }) => {
  const errors = await open(page);
  expect(await theme(page)).toBe('ink');
  await scrollToChapter(page, 'ch-build');
  expect(await theme(page)).toBe('paper');
  await scrollToChapter(page, 'ch-break');
  expect(await theme(page)).toBe('ink');
  // just above the boundary the chapter before still sits under the header
  await scrollToChapter(page, 'ch-stages', -40);
  expect(await theme(page)).toBe('ink');
  await scrollToChapter(page, 'ch-stages', 40);
  expect(await theme(page)).toBe('paper');
  // the header really takes the paper ground
  const bg = await page.locator('[data-header]').evaluate((el) => getComputedStyle(el).getPropertyValue('--ground').trim());
  expect(bg).toBe('#e8ebf0');
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(250);
  expect(await theme(page)).toBe('ink');
  expect(errors).toEqual([]);
});

test('chapters: the header compacts once the first chapter is behind it', async ({ page }) => {
  await open(page);
  const compact = () => page.locator('[data-header]').evaluate((el) => el.hasAttribute('data-compact'));
  expect(await compact()).toBe(false);
  await scrollToChapter(page, 'ch-build');
  expect(await compact()).toBe(true);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(250);
  expect(await compact()).toBe(false);
});

test('chapters: the rail marks the current chapter', async ({ page }) => {
  await open(page);
  const current = () => page.locator('[data-rail] [aria-current="true"]').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(await current()).toEqual(['#ch-hero']);
  await scrollToChapter(page, 'ch-break', 300);
  expect(await current()).toEqual(['#ch-break']);
});

test('chapters: a rail link moves focus to the chapter heading (pointer and keyboard)', async ({ page }) => {
  await open(page);
  await page.locator('[data-rail] a[href="#ch-stages"]').click();
  await expect(page.locator('#h-stages')).toBeFocused();
  await expect(page.locator('#h-stages')).toBeInViewport();
  expect(new URL(page.url()).hash).toBe('#ch-stages');

  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.locator('[data-rail] a[href="#ch-build"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#h-build')).toBeFocused();
  await expect(page.locator('#h-build')).toBeInViewport();
});

test('chapters: the rail is reachable by keyboard on desktop and hidden under 64rem', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit Tab skips links by default (Safari keyboard-access setting)');
  await open(page, 1440);
  await expect(page.locator('[data-rail]')).toBeVisible();
  let reached = false;
  for (let i = 0; i < 12 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => !!document.activeElement?.closest('[data-rail]'));
  }
  expect(reached).toBe(true);
  await page.setViewportSize({ width: 1000, height: 900 });
  await expect(page.locator('[data-rail]')).toBeHidden();
});
