import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page, type TestInfo } from '@playwright/test';

// The preview server under test; E2E_ORIGIN points the suite at another local port
export const ORIGIN = process.env.E2E_ORIGIN || 'http://127.0.0.1:8080';

export const SITEMAP_PATHS: string[] = [
  ...readFileSync(resolve(process.cwd(), 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g),
].map((m) => new URL(m[1]).pathname);

export const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];

export function pageName(path: string): string {
  const n = path.replace(/^\/|\/$/g, '').replace(/\//g, '-');
  return n || 'home';
}

/** Soft assertion tagged so the report generator can group by check. */
export function check(tag: string, ok: boolean, evidence: string) {
  test.info().annotations.push({ type: 'check', description: `${tag}|${ok ? 'pass' : 'fail'}` });
  expect.soft(ok, `[${tag}] ${evidence}`).toBeTruthy();
}

/** Attach monitors that exist before any page script runs. */
export async function monitor(page: Page) {
  await page.addInitScript(() => {
    (window as any).__csp = [];
    document.addEventListener('securitypolicyviolation', (e: any) => {
      (window as any).__csp.push(`${e.violatedDirective} blocked ${e.blockedURI}`);
    });
  });
  const state = {
    consoleErrors: [] as string[],
    pageErrors: [] as string[],
    foreign: [] as string[],
    failed: [] as string[],
    badStatus: [] as string[],
    sizeJobs: [] as Promise<number>[],
  };
  page.on('console', (m) => {
    if (m.type() === 'error') state.consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => state.pageErrors.push(String(e)));
  page.on('request', (r) => {
    const u = r.url();
    if (/^(data|blob|about):/.test(u)) return;
    if (!u.startsWith(ORIGIN + '/')) state.foreign.push(u);
  });
  page.on('requestfailed', (r) => state.failed.push(`${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(ORIGIN)) state.badStatus.push(`${r.status()} ${r.url()}`);
  });
  page.on('requestfinished', (r) => {
    state.sizeJobs.push(
      r.sizes().then((s) => s.responseBodySize + s.responseHeadersSize).catch(() => 0),
    );
  });
  return state;
}

/** Scroll top to bottom in steps so scroll-reveal and lazy images settle. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(300, innerHeight - 100);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    scrollTo(0, 0);
  });
}

export function browserName(info: TestInfo) {
  return info.project.name;
}
