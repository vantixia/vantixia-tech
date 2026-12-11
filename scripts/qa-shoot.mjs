#!/usr/bin/env node
// Full-page screenshots of one page at 1440x900 and 390x844, with console and CSP checks.
// Needs the local server running (npm run serve).
// Usage: node scripts/qa-shoot.mjs [path=/] [name=home] [baseUrl=http://127.0.0.1:5173]
// Output: docs/qa/<name>-1440.png, docs/qa/<name>-390.png. Exits 1 on console errors.

import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const path = process.argv[2] || "/";
const name = process.argv[3] || "home";
const base = process.argv[4] || "http://127.0.0.1:5173";
const outDir = fileURLToPath(new URL("../docs/qa/", import.meta.url));
await mkdir(outDir, { recursive: true });

const sizes = [
  { w: 1440, h: 900 },
  { w: 390, h: 844 },
];
const problems = [];
const external = [];
const browser = await chromium.launch();

try {
  for (const { w, h } of sizes) {
    const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error" || /Content Security Policy/i.test(msg.text())) {
        problems.push(`[${w}] console ${msg.type()}: ${msg.text()}`);
      }
    });
    page.on("pageerror", (err) => problems.push(`[${w}] pageerror: ${err.message}`));
    page.on("request", (req) => {
      const u = new URL(req.url());
      if (!["127.0.0.1", "localhost"].includes(u.hostname) && u.protocol !== "data:") external.push(req.url());
    });
    page.on("response", (res) => {
      if (res.status() >= 400) problems.push(`[${w}] HTTP ${res.status()}: ${res.url()}`);
    });

    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // Scroll through so reveal-on-scroll content is in its final state, then return to top.
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `${outDir}${name}-${w}.png`, fullPage: true });
    console.log(`saved docs/qa/${name}-${w}.png`);
    await context.close();
  }
} finally {
  await browser.close();
}

if (external.length) problems.push(`external requests: ${[...new Set(external)].join(", ")}`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("console errors: 0, CSP violations: 0, external requests: 0");
