#!/usr/bin/env node
// Full-page screenshots of every sitemap page plus the 404 at 1440x900 and 390x844,
// for before/after comparison during the scroll-story rebuild. One browser, one page at a time.
// Usage: node scripts/qa-rebuild-shoot.mjs <outDir=docs/qa/rebuild/before> <baseUrl=http://127.0.0.1:5174> [path ...]
// Exits 1 if any page logs a console error, a page error or an HTTP error.

import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const outDir = resolve(process.argv[2] || "docs/qa/rebuild/before");
const base = (process.argv[3] || "http://127.0.0.1:5174").replace(/\/$/, "");
let paths = process.argv.slice(4);
if (!paths.length) {
  const xml = await readFile(resolve("sitemap.xml"), "utf8");
  paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  paths.push("/404.html");
}
await mkdir(outDir, { recursive: true });

const name = (p) => p.replace(/^\/|\/$/g, "").replace(/\.html$/, "").replace(/\//g, "-") || "home";
const sizes = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];
const problems = [];
const browser = await chromium.launch();
let shots = 0;

try {
  for (const vp of sizes) {
    const context = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
    for (const p of paths) {
      const page = await context.newPage();
      page.on("console", (m) => {
        if (m.type() === "error") problems.push(`[${vp.width} ${p}] console: ${m.text()}`);
      });
      page.on("pageerror", (e) => problems.push(`[${vp.width} ${p}] pageerror: ${e.message}`));
      page.on("response", (r) => {
        if (r.status() >= 400 && !(p === "/404.html" && r.url().endsWith("/404.html")))
          problems.push(`[${vp.width} ${p}] HTTP ${r.status()}: ${r.url()}`);
      });
      await page.goto(base + p, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(async () => {
        const step = window.innerHeight * 0.8;
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 80));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${outDir}/${name(p)}-${vp.width}.png`, fullPage: true });
      shots++;
      await page.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
}

console.log(`saved ${shots} screenshots to ${outDir}`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("console errors: 0, page errors: 0, HTTP errors: 0");
