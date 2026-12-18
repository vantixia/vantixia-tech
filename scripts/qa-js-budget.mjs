#!/usr/bin/env node
// Added-JS budget (gzip level 9): the files a page loads on top of the logo and the shared motion.js baseline.
// Usage: node scripts/qa-js-budget.mjs   (prints Home and the inner-page cases)
import { readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";

const gz = (f) => gzipSync(readFileSync(f), { level: 9 }).length;
const moment = (id) => readdirSync(`js/moments/${id}`).filter((n) => n.endsWith(".js")).reduce((a, n) => a + gz(`js/moments/${id}/${n}`), 0);
const core = gz("js/moments/lib.js") + gz("js/moments/moments.js");
const base = gz("js/scroll.js") + gz("js/chapters.js");
const lenis = gz("js/vendor/lenis/lenis.mjs");
const cases = {
  "Home (desktop, mouse)": base + lenis + core + moment("word-highlight") + moment("marquee-row") + moment("counter-rolls") + gz("js/site/diagrams.js"),
  "Service page (desktop)": base + lenis + gz("js/site/diagrams.js"),
  "About (desktop, word-highlight)": base + lenis + core + moment("word-highlight"),
  "Chapter page without moments (desktop)": base + lenis,
  "Chapter page without moments (phone)": base,
};
for (const [name, bytes] of Object.entries(cases)) console.log(`${String(bytes).padStart(6)} B  ${(bytes / 1024).toFixed(1)} KiB  ${name}`);
