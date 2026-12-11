import { test, expect, type Page } from '@playwright/test';
import { check, monitor } from './helpers';

test.use({ viewport: { width: 1440, height: 900 } });

// emailjs blockHeadless rejects navigator.webdriver=true (set by Playwright) with a 451 before any
// request is made, so the harness masks it. Real visitors are unaffected.
async function setup(page: Page, status: number) {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true });
  });
  const hits: string[] = [];
  // Every request to EmailJS is fulfilled locally; none leave the machine.
  await page.route(/^https:\/\/api\.emailjs\.com\//, async (route) => {
    hits.push(route.request().method() + ' ' + route.request().url());
    await route.fulfill({
      status,
      contentType: 'text/plain',
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      body: status === 200 ? 'OK' : 'Internal error',
    });
  });
  const m = await monitor(page);
  await page.goto('/contact/');
  await page.waitForLoadState('networkidle');
  return { hits, m };
}

async function fill(page: Page, honeypot = false) {
  await page.fill('#name', 'QA Tester');
  await page.fill('#email', 'qa@example.com');
  await page.fill('#company', 'QA Co');
  await page.fill('#building', 'A test project');
  if (honeypot) await page.locator('input[name="vx_hp_check"]').evaluate((e: HTMLInputElement) => (e.value = 'http://spam.example'));
}

test('contact: empty required fields show validation errors, no request', async ({ page }) => {
  const { hits } = await setup(page, 200);
  await expect(page.locator('[data-contact-form-wrap]')).toBeVisible();
  await page.locator('[data-contact-submit]').click();
  for (const id of ['name', 'email', 'building']) {
    const txt = ((await page.locator(`#${id}-error`).textContent()) ?? '').trim();
    check('contact-validation', txt.length > 0, `#${id}-error empty`);
    check('contact-aria-invalid', (await page.locator(`#${id}`).getAttribute('aria-invalid')) === 'true', `#${id} aria-invalid`);
  }
  check('contact-focus-first-invalid', await page.locator('#name').evaluate((e) => e === document.activeElement), 'focus not on first invalid field');
  const status = page.locator('[data-contact-status]');
  await expect(status).toHaveText('3 fields need attention: Name, Email, What are you building.');
  // A repeated failure is cleared and set again so the live region re-announces it.
  await page.locator('[data-contact-submit]').click();
  await expect(status).toHaveText('3 fields need attention: Name, Email, What are you building.');
  await page.fill('#name', 'A');
  await page.fill('#email', 'not-an-email');
  await page.locator('[data-contact-submit]').click();
  const e = ((await page.locator('#email-error').textContent()) ?? '').trim();
  check('contact-email-format', e.length > 0, 'bad email format accepted');
  check('contact-no-request-when-invalid', hits.length === 0, hits.join(','));
});

test('contact: 200 shows success state', async ({ page }) => {
  const { hits } = await setup(page, 200);
  await fill(page);
  const submit = page.locator('[data-contact-submit]');
  await submit.focus();
  await page.keyboard.press('Enter');
  // While the send waits, the button keeps focus (aria-disabled, not disabled) and a status explains the wait.
  await expect(submit).toHaveAttribute('aria-disabled', 'true');
  check('contact-busy-keeps-focus', await submit.evaluate((e) => e === document.activeElement), 'focus left the submit button');
  await expect(page.locator('[data-contact-status]')).toContainText('Sending your project details');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-contact-success]')).toBeVisible();
  check('contact-success-one-request', hits.length === 1, `requests: ${hits.join(',')}`);
  check('contact-success-form-hidden', !(await page.locator('[data-contact-form-wrap]').isVisible()), 'form still visible');
  check('contact-success-focus', await page.locator('[data-contact-success]').evaluate((e) => e === document.activeElement), 'focus not on success box');
  await page.locator('[data-contact-again]').click();
  check('contact-again', await page.locator('[data-contact-form-wrap]').isVisible(), 'form not restored');
});

test('contact: 500 shows error with mailto fallback and keeps answers', async ({ page }) => {
  const { hits } = await setup(page, 500);
  await fill(page);
  await page.locator('[data-contact-submit]').click();
  await expect(page.locator('[data-contact-error]')).toBeVisible();
  const href = (await page.locator('[data-contact-mailto]').getAttribute('href')) ?? '';
  check('contact-mailto-fallback', href.startsWith('mailto:info@vantixia.in?') && href.includes('QA%20Tester') && href.includes('A%20test%20project'), href.slice(0, 120));
  check('contact-error-keeps-values', (await page.inputValue('#building')) === 'A test project', 'form values lost');
  check('contact-error-one-request', hits.length === 1, hits.join(','));
  check('contact-error-submit-reenabled', await page.locator('[data-contact-submit]').isEnabled(), 'submit stays disabled');
});

test('contact: honeypot blocks the send (fake success, zero requests)', async ({ page }) => {
  const { hits } = await setup(page, 200);
  await fill(page, true);
  await page.locator('[data-contact-submit]').click();
  await page.waitForTimeout(500);
  check('contact-honeypot-no-request', hits.length === 0, `requests: ${hits.join(',')}`);
});

test('contact: honeypot field hidden from users', async ({ page }) => {
  await setup(page, 200);
  const box = await page.locator('input[name="vx_hp_check"]').boundingBox();
  const vis = await page.locator('input[name="vx_hp_check"]').isVisible();
  check('contact-honeypot-hidden', !vis || !box || box.x < -100 || box.width <= 1, `visible=${vis} box=${JSON.stringify(box)}`);
});
