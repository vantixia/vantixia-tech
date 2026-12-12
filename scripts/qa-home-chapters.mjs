#!/usr/bin/env node
// One screenshot per Home chapter (the chapter scrolled to the top of the screen), at the given widths.
// Usage: node scripts/qa-home-chapters.mjs <outDir=docs/qa/rebuild/phase3> <baseUrl=http://127.0.0.1:5174> [width ...]
// Default widths: 1440 and 390. Heights 900 and 844. Exits 1 on any console, page or HTTP error.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const outDir = resolve(process.argv[2] || "docs/qa/rebuild/phase3");
const base = (process.argv[3] || "http://127.0.0.1:5174").replace(/\/$/, "");
const widths = process.argv.slice(4).map(Number).filter(Boolean);
if (!widths.length) widths.push(1440, 390);
await mkdir(outDir, { recursive: true });

const problems = [];
const browser = await chromium.launch();
try {
  for (const width of widths) {
    const height = width >= 1000 ? 900 : width >= 700 ? 1024 : 844;
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    page.on("console", (m) => { if (m.type() === "error") problems.push(`[${width}] console: ${m.text()}`); });
    page.on("pageerror", (e) => problems.push(`[${width}] pageerror: ${e.message}`));
    page.on("response", (r) => { if (r.status() >= 400) problems.push(`[${width}] ${r.status()} ${r.url()}`); });
    await page.goto(base + "/", { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.motion === "ready" && document.documentElement.dataset.chapters === "ready");
    await page.waitForTimeout(800);
    const ids = await page.evaluate(() => [...document.querySelectorAll("main > [data-chapter]")].map((s) => s.id));
    for (const [i, id] of ids.entries()) {
      await page.evaluate((id) => {
        const el = document.getElementById(id);
        scrollTo({ top: el.getBoundingClientRect().top + scrollY - (document.querySelector("[data-header]")?.offsetHeight ?? 0), behavior: "instant" });
      }, id);
      await page.waitForTimeout(700);
      await page.screenshot({ path: resolve(outDir, `home-${String(i + 1).padStart(2, "0")}-${id.replace("ch-", "")}-${width}.png`) });
    }
    await context.close();
  }
} finally {
  await browser.close();
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("ok");
