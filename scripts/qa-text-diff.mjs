#!/usr/bin/env node
// Content guard for the Phase 5 conversion: the visible words of <main> and every JSON-LD block must match the commit given
// (default HEAD), except for eyebrow markers and label casing. Usage: node scripts/qa-text-diff.mjs [ref=HEAD] [page ...]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const ref = process.argv[2] || "HEAD";
const pages = process.argv.slice(3).length
  ? process.argv.slice(3)
  : execFileSync("git", ["ls-files", "*index.html", "404.html"], { encoding: "utf8" }).split("\n").filter((f) => f && !f.startsWith("docs/") && !f.startsWith("tests/") && f !== "index.html");
const words = (html) => {
  const main = (html.match(/<main[\s\S]*?<\/main>/) || [""])[0].replace(/<!--[\s\S]*?-->/g, "");
  return main.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#8209;/g, "\u2011").replace(/\/\/:/g, " ").toLowerCase().split(/\s+/).filter(Boolean);
};
const ld = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.stringify(JSON.parse(m[1]))).join("|");
let bad = 0;
for (const p of pages) {
  const before = execFileSync("git", ["show", `${ref}:${p}`], { encoding: "utf8", maxBuffer: 1 << 26 });
  const after = readFileSync(p, "utf8");
  const a = words(before), b = words(after);
  const count = (arr) => arr.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
  const ca = count(a), cb = count(b);
  const lost = [...ca].filter(([w, n]) => (cb.get(w) || 0) < n).map(([w, n]) => `${w} -${n - (cb.get(w) || 0)}`);
  const gained = [...cb].filter(([w, n]) => (ca.get(w) || 0) < n).map(([w, n]) => `${w} +${n - (ca.get(w) || 0)}`);
  const ldSame = ld(before) === ld(after);
  if (lost.length || gained.length || !ldSame) bad++;
  console.log(`${lost.length || gained.length || !ldSame ? "DIFF" : "same"}  ${p}${ldSame ? "" : "  JSON-LD CHANGED"}${lost.length ? "  lost: " + lost.slice(0, 12).join(", ") : ""}${gained.length ? "  gained: " + gained.slice(0, 12).join(", ") : ""}`);
}
process.exit(bad ? 1 : 0);
