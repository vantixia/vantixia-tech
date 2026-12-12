#!/usr/bin/env node
// One-browser sweep of every sitemap page plus the 404: horizontal overflow at 1440, 1024, 768, 390 and 320, and with JavaScript
// off every h1 and h2 in <main> is visible. The same checks as the overflow and JavaScript-off tests in tests/e2e/inner-pages.spec.ts,
// without a browser launch per test (a full run of the spec takes an hour on a busy machine).
// Usage: node scripts/qa-inner-sweep.mjs [baseUrl=http://127.0.0.1:5174]
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";

const base = (process.argv[2] || "http://127.0.0.1:5174").replace(/\/$/, "");
const xml = await readFile("sitemap.xml", "utf8");
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => p !== "/");
paths.push("/404.html");
const problems = [];
let checks = 0;
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const p of paths) {
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base + p, { waitUntil: "load" });
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      checks++;
      if (sw > width) problems.push(`overflow ${p} @${width}: scrollWidth ${sw}`);
    }
  }
  await ctx.close();
  const off = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page2 = await off.newPage();
  for (const p of paths) {
    await page2.goto(base + p, { waitUntil: "load" });
    for (const h of await page2.locator("main :is(h1, h2)").all()) {
      checks++;
      if (!(await h.isVisible())) problems.push(`JS off ${p}: hidden heading "${(await h.textContent())?.trim()}"`);
    }
  }
  await off.close();
} finally {
  await browser.close();
}
console.log(`${checks} checks, ${problems.length} problems`);
for (const x of problems) console.log(x);
process.exit(problems.length ? 1 : 0);
