#!/usr/bin/env node
// Stamps partials/header.html and partials/footer.html into every page.
// Pages: every **/index.html plus the root 404.html (working folders are skipped).
// Each page must contain the marker pairs:
//   <!-- header:start --> ... <!-- header:end -->
//   <!-- footer:start --> ... <!-- footer:end -->
// The header nav link matching the page gets aria-current="page" (exact match)
// or aria-current="true" (the page sits inside that section, e.g. a service page).
// Zero dependencies. Usage: node scripts/sync-partials.mjs [--check]
//   --check  exits 1 if any page would change or is missing a marker pair (for CI), without writing.
// A page without markers is always reported, and makes either mode exit 1.

import { readFile, writeFile, readdir } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKIP_DIRS = new Set([
  "node_modules",
  "_site",
  "partials",
  "scripts",
  "docs",
  "vantixia-info",
  "content-drafts",
  "test-results",
  "playwright-report",
  "fonts",
  "css",
  "js",
  "img",
]);
const CHECK = process.argv.includes("--check");
const missing = [];

async function findPages(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      out.push(...(await findPages(full)));
    } else if (entry.name === "index.html" || (dir === ROOT && entry.name === "404.html")) {
      out.push(full);
    }
  }
  return out;
}

// "/services/web-apps/" for services/web-apps/index.html; "/404.html" for 404.html
function urlPathFor(file) {
  const rel = relative(ROOT, file).split(sep).join("/");
  if (rel === "404.html") return "/404.html";
  return "/" + rel.replace(/index\.html$/, "");
}

function markHeader(header, pagePath) {
  // Clear any aria-current carried in the partial, then set the best match.
  let html = header.replace(/\s+aria-current="[^"]*"/g, "");
  const linkRe = /<a class="nav-link" href="([^"]+)"/g;
  let best = null;
  for (const m of html.matchAll(linkRe)) {
    const href = m[1];
    if (href === "/" || !href.startsWith("/")) continue;
    if (pagePath.startsWith(href) && (!best || href.length > best.length)) best = href;
  }
  if (!best) return html;
  const value = pagePath === best ? "page" : "true";
  return html.replace(
    `<a class="nav-link" href="${best}"`,
    `<a class="nav-link" href="${best}" aria-current="${value}"`
  );
}

function stamp(html, name, content, file) {
  const re = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!re.test(html)) {
    missing.push(relative(ROOT, file));
    console.error(`  ! ${relative(ROOT, file)}: missing <!-- ${name}:start --> / <!-- ${name}:end --> markers`);
    return html;
  }
  return html.replace(re, (_, start, end) => `${start}\n${content.trim()}\n${end}`);
}

async function main() {
  const header = await readFile(join(ROOT, "partials", "header.html"), "utf8");
  const footer = await readFile(join(ROOT, "partials", "footer.html"), "utf8");
  const pages = await findPages(ROOT);
  let changed = 0;

  for (const file of pages.sort()) {
    const before = await readFile(file, "utf8");
    let after = stamp(before, "header", markHeader(header, urlPathFor(file)), file);
    after = stamp(after, "footer", footer, file);
    if (after !== before) {
      changed++;
      if (!CHECK) await writeFile(file, after, "utf8");
      console.log(`  ${CHECK ? "would update" : "updated"} ${relative(ROOT, file)}`);
    }
  }

  console.log(`${pages.length} page(s) scanned, ${changed} ${CHECK ? "out of date" : "updated"}.`);
  if (missing.length) {
    console.error(`${missing.length} marker pair(s) missing; add them so the shared header and footer can be stamped.`);
    process.exit(1);
  }
  if (CHECK && changed) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
