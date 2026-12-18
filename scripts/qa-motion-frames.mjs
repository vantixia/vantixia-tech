#!/usr/bin/env node
// Frame captures of every moment on the motion fixture (tests/e2e/fixtures/moments.html), for the motion review of
// rebuild task 2.3. One browser, 1440x900. For each moment: scrubbed ones at five scroll positions across their run,
// time-based ones at four moments after they enter, and the reduced-motion finished state. The fixture is served
// on a scratch URL of the local server through a Playwright route; nothing here is published.
// Usage: node scripts/qa-motion-frames.mjs [outDir=docs/qa/rebuild/phase2/motion] [baseUrl=http://127.0.0.1:5174]

import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const outDir = resolve(process.argv[2] || "docs/qa/rebuild/phase2/motion");
const base = (process.argv[3] || "http://127.0.0.1:5174").replace(/\/$/, "");
const url = `${base}/__fixture/moments.html`;
const fixture = await readFile(resolve("tests/e2e/fixtures/moments.html"), "utf8");
await mkdir(outDir, { recursive: true });

const SCRUBBED = ["word-highlight", "pinned-chapters", "line-carries-colour", "closing-lift"];
const TIMED = ["lines-rise", "counter-rolls", "marquee-row"];
const errors = [];
let shots = 0;
const browser = await chromium.launch();

async function open(reducedMotion) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console ${m.text()}`); });
  await page.route(url, (r) => r.fulfill({ body: fixture, contentType: "text/html" }));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.documentElement.dataset.momentsReady !== undefined);
  return { context, page };
}

const box = (page, id) => page.evaluate((id) => {
  const el = document.querySelector(`[data-moment="${id}"]`);
  const r = el.getBoundingClientRect();
  return { top: r.top + scrollY, height: r.height, vh: innerHeight };
}, id);
const to = (page, y) => page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), Math.max(0, Math.round(y)));

try {
  const { context, page } = await open("no-preference");
  for (const id of SCRUBBED) {
    const b = await box(page, id);
    // from the host's top at the screen's foot to its foot at the screen's top (pinned: through its hold)
    const start = b.top - b.vh, end = b.top + b.height - b.vh * (id === "pinned-chapters" ? 1 : 0.2);
    for (let i = 0; i < 5; i++) {
      await to(page, start + ((end - start) * (i + 0.5)) / 5);
      await page.waitForTimeout(650);
      await page.screenshot({ path: `${outDir}/${id}-${i + 1}.png` });
      shots++;
    }
  }
  await context.close();
  // a time-based moment plays once: each gets a fresh page, jumped straight to, timed from the jump
  for (const id of TIMED) {
    const fresh = await open("no-preference");
    const b = await box(fresh.page, id);
    await to(fresh.page, b.top - b.vh * 0.25);
    let last = 0;
    for (const [i, ms] of [30, 250, 600, 1600].entries()) {
      await fresh.page.waitForTimeout(ms - last);
      last = ms;
      await fresh.page.screenshot({ path: `${outDir}/${id}-${i + 1}.png` });
      shots++;
    }
    await fresh.context.close();
  }

  const reduced = await open("reduce");
  for (const id of [...SCRUBBED, ...TIMED]) {
    const b = await box(reduced.page, id);
    await to(reduced.page, b.top - 80);
    await reduced.page.waitForTimeout(200);
    await reduced.page.screenshot({ path: `${outDir}/${id}-reduced.png` });
    shots++;
  }
  await reduced.context.close();
} finally {
  await browser.close();
}

console.log(`saved ${shots} frames to ${outDir}`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
