#!/usr/bin/env node
// Zero-dependency checks on the public site (the build allow-list), run in CI before the build.
//   - every canonical URL matches the page's own path
//   - sitemap.xml lists exactly the existing pages (404 excluded)
//   - every internal href/src resolves to a published file, and every #anchor to an id
//   - no em or en dashes (U+2014, U+2013) in public text files (js/vendor excluded)
//   - no duplicate ids on a page
//   - every JSON-LD block parses
//   - exactly one h1 per page
//   - <title> at most 60 characters; meta description 120 to 160 characters (404 exempt)
//   - og:url equals the canonical URL; og:image and twitter:image files exist
// Usage: node scripts/lint-site.mjs   (exits 1 and lists every problem if any check fails)

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ALLOW, isAllowedPath } from "./site-files.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ORIGIN = "https://tech.vantixia.in";
const TEXT_EXT = new Set([".html", ".css", ".js", ".mjs", ".xml", ".txt", ".json", ".svg", ".webmanifest", ""]);
const DASHES = /[\u2013\u2014]/;

const MAX_TITLE = 60;
const MIN_DESC = 120;
const MAX_DESC = 160;

const decodeEntities = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

// content="" of a <meta attr="key"> tag, decoded, or null when the tag is absent
function metaContent(markup, attr, key) {
  const m = markup.match(new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`));
  return m ? decodeEntities(m[1]) : null;
}

const problems = [];
const fail = (file, message) => problems.push(`${file}: ${message}`);

function walk(path, files = []) {
  if (statSync(path).isDirectory()) {
    for (const name of readdirSync(path)) walk(join(path, name), files);
  } else {
    files.push(path);
  }
  return files;
}

const rel = (file) => relative(ROOT, file).split(sep).join("/");
const publicFiles = ALLOW.flatMap((entry) => walk(join(ROOT, entry)));
const pages = publicFiles.filter((f) => f.endsWith(".html"));

// "/about/" for about/index.html, "/404.html" for 404.html
function urlPathFor(file) {
  const r = rel(file);
  return r.endsWith("index.html") ? "/" + r.slice(0, -"index.html".length) : "/" + r;
}

// Markup with comments and scripts removed, so notes and JSON do not count as links or ids.
function markupOf(html) {
  return html.replace(/<!--[\s\S]*?-->/g, "").replace(/<script\b[\s\S]*?<\/script>/gi, "");
}

function idsOf(html) {
  return [...markupOf(html).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
}

const pageCache = new Map();
function pageFor(urlPath) {
  if (!isAllowedPath(urlPath)) return null;
  let file = join(ROOT, decodeURIComponent(urlPath));
  if (urlPath.endsWith("/")) file = join(file, "index.html");
  else if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file) || !statSync(file).isFile()) return null;
  return file;
}

function idsAt(file) {
  if (!pageCache.has(file)) pageCache.set(file, new Set(idsOf(readFileSync(file, "utf8"))));
  return pageCache.get(file);
}

// 1. Dashes in every public text file
for (const file of publicFiles) {
  if (file.includes(`${sep}js${sep}vendor${sep}`)) continue;
  if (!TEXT_EXT.has(extname(file).toLowerCase())) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (DASHES.test(line)) fail(rel(file), `line ${i + 1} contains an em or en dash`);
  });
}

// 2. Per-page checks
const pageUrls = new Set();
for (const file of pages) {
  const name = rel(file);
  const html = readFileSync(file, "utf8");
  const markup = markupOf(html);
  const urlPath = urlPathFor(file);
  const isNotFound = name === "404.html";
  if (!isNotFound) pageUrls.add(ORIGIN + urlPath);

  // Canonical
  const canon = [...markup.matchAll(/<link\s+rel="canonical"\s+href="([^"]*)"/g)].map((m) => m[1]);
  if (!isNotFound) {
    if (canon.length !== 1) fail(name, `expected one canonical link, found ${canon.length}`);
    else if (canon[0] !== ORIGIN + urlPath) fail(name, `canonical ${canon[0]} does not match ${ORIGIN + urlPath}`);
  }

  // Title length (the brand suffix counts)
  const titles = [...markup.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => decodeEntities(m[1]).trim());
  if (titles.length !== 1) fail(name, `expected one <title>, found ${titles.length}`);
  else if (titles[0].length > MAX_TITLE) fail(name, `<title> is ${titles[0].length} characters (max ${MAX_TITLE}): ${titles[0]}`);

  // Meta description length
  const desc = metaContent(markup, "name", "description");
  if (!isNotFound) {
    if (desc === null) fail(name, "missing meta description");
    else if (desc.length < MIN_DESC || desc.length > MAX_DESC) {
      fail(name, `meta description is ${desc.length} characters (want ${MIN_DESC} to ${MAX_DESC})`);
    }
  }

  // Canonical and og:url agree
  const ogUrl = metaContent(markup, "property", "og:url");
  if (!isNotFound && canon.length === 1 && ogUrl !== canon[0]) fail(name, `og:url ${ogUrl} does not match canonical ${canon[0]}`);

  // og:image (and twitter:image) point at files that exist
  for (const [attr, key] of [["property", "og:image"], ["name", "twitter:image"]]) {
    const img = metaContent(markup, attr, key);
    if (img === null) {
      if (!isNotFound && key === "og:image") fail(name, "missing og:image");
      continue;
    }
    const imgPath = img.startsWith(ORIGIN + "/") ? img.slice(ORIGIN.length) : img.startsWith("/") ? img : null;
    if (!imgPath) fail(name, `${key} ${img} is not on ${ORIGIN}`);
    else if (!pageFor(imgPath)) fail(name, `${key} ${img} does not exist`);
  }

  // One h1
  const h1s = (markup.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) fail(name, `expected exactly one h1, found ${h1s}`);

  // Duplicate ids
  const seen = new Set();
  for (const id of idsOf(html)) {
    if (seen.has(id)) fail(name, `duplicate id "${id}"`);
    seen.add(id);
  }

  // JSON-LD
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch (err) {
      fail(name, `JSON-LD does not parse: ${err.message}`);
    }
  }

  // Internal links and anchors
  for (const m of markup.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    let ref = m[1].replace(/&amp;/g, "&");
    if (!ref) {
      fail(name, "empty href or src");
      continue;
    }
    if (ref.startsWith(ORIGIN + "/")) ref = ref.slice(ORIGIN.length);
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) continue; // external, mailto:, tel:
    const [beforeHash, hash] = ref.split("#");
    const pathPart = beforeHash.split("?")[0];
    let target = file;
    if (pathPart) {
      const resolved = new URL(pathPart, ORIGIN + urlPath).pathname;
      target = pageFor(resolved);
      if (!target) {
        fail(name, `link to ${m[1]} does not resolve to a published file`);
        continue;
      }
    }
    if (hash !== undefined && hash !== "" && target.endsWith(".html") && !idsAt(target).has(decodeURIComponent(hash))) {
      fail(name, `anchor ${m[1]} has no matching id`);
    }
  }
}

// 3. Sitemap lists exactly the pages
const sitemap = readFileSync(join(ROOT, "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const locSet = new Set(locs);
if (locSet.size !== locs.length) fail("sitemap.xml", "lists a URL more than once");
for (const url of pageUrls) if (!locSet.has(url)) fail("sitemap.xml", `missing ${url}`);
for (const url of locSet) if (!pageUrls.has(url)) fail("sitemap.xml", `lists ${url}, which is not a page`);

if (problems.length) {
  console.error(`Site lint found ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`Site lint passed: ${pages.length} pages, ${publicFiles.length} public files checked.`);
