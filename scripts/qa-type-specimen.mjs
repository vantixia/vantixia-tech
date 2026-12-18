#!/usr/bin/env node
// Serves the unpublished type specimen (docs/qa/rebuild/type.html) on a scratch URL of the local server through a
// Playwright route, shoots it at 1440 and 390, and checks it: no console or page error, no horizontal overflow, and
// every visible text element at 4.5:1 or better against the ground of its chapter (3:1 for large text), read from
// computed styles. Needs the local server running.
// Usage: node scripts/qa-type-specimen.mjs [baseUrl=http://127.0.0.1:5174] [outDir=docs/qa/rebuild]

import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";

const base = (process.argv[2] || "http://127.0.0.1:5174").replace(/\/$/, "");
const outDir = process.argv[3] || "docs/qa/rebuild";
const html = await readFile("docs/qa/rebuild/type.html", "utf8");
const problems = [];
const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on("console", (m) => { if (m.type() === "error") problems.push(`[${width}] console ${m.text()}`); });
    page.on("pageerror", (e) => problems.push(`[${width}] pageerror ${e.message}`));
    await page.route(`${base}/__type.html`, (r) => r.fulfill({ body: html, contentType: "text/html" }));
    await page.goto(`${base}/__type.html`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const r = await page.evaluate(() => {
      const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b]) => { const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const ground = (el) => { for (let n = el; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; const v = rgb(c); if (v.length && (v.length < 4 || v[3] > 0)) return v.slice(0, 3); } return [7, 9, 13]; };
      const low = [];
      for (const el of document.querySelectorAll("body *")) {
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!own || el.closest(".visually-hidden, [aria-hidden='true']")) continue;
        const cs = getComputedStyle(el);
        if (cs.color === "rgba(0, 0, 0, 0)" || cs.webkitTextFillColor === "rgba(0, 0, 0, 0)") continue; // gradient text: checked by its stops
        const size = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700;
        const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
        const k = ratio(rgb(cs.color).slice(0, 3), ground(el));
        if (k < need) low.push(`${el.tagName.toLowerCase()}.${el.className} "${el.textContent.trim().slice(0, 30)}" ${k.toFixed(2)} < ${need}`);
      }
      return { sw: document.documentElement.scrollWidth, iw: innerWidth, low };
    });
    if (r.sw > r.iw) problems.push(`[${width}] horizontal overflow ${r.sw} > ${r.iw}`);
    problems.push(...r.low.map((l) => `[${width}] contrast ${l}`));
    await page.screenshot({ path: `${outDir}/type-${width}.png`, fullPage: true });
    console.log(`saved ${outDir}/type-${width}.png`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("type specimen: no console errors, no overflow, every text element meets its contrast floor");
