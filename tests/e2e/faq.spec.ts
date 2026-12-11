import { test, expect } from '@playwright/test';
import { check } from './helpers';

test('faq: details open and close by click and keyboard', async ({ page }) => {
  await page.goto('/faq/');
  const items = page.locator('main details');
  const n = await items.count();
  check('faq-has-items', n > 0, `found ${n} details`);
  for (let i = 0; i < n; i++) {
    const d = items.nth(i);
    const s = d.locator('summary');
    await s.scrollIntoViewIfNeeded();
    const was = await d.evaluate((e: HTMLDetailsElement) => e.open);
    await s.click();
    const after = await d.evaluate((e: HTMLDetailsElement) => e.open);
    check('faq-click-toggle', after !== was, `item ${i} open ${was}->${after}`);
    await s.click();
    const back = await d.evaluate((e: HTMLDetailsElement) => e.open);
    check('faq-click-restore', back === was, `item ${i} after 2nd click open=${back}`);
  }
  const s0 = items.first().locator('summary');
  await s0.focus();
  await page.keyboard.press('Enter');
  expect.soft(await items.first().evaluate((e: HTMLDetailsElement) => e.open), '[faq-keyboard] Enter did not open').toBeTruthy();
  await page.keyboard.press('Space');
  check('faq-keyboard', !(await items.first().evaluate((e: HTMLDetailsElement) => e.open)), 'Space did not close');
  const ans = items.first().locator('summary ~ *').first();
  await s0.click();
  await expect(ans).toBeVisible();
});
