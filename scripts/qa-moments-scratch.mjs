#!/usr/bin/env node
// Scratch check for the design-lab moments copied into js/moments/. Each moment's own demo.html (read from the
// design lab, never written) is served on a scratch URL of the local server through a Playwright route, with its
// moment imports pointed at this site's copies in /js/moments/. Nothing here is published.
// Usage: node scripts/qa-moments-scratch.mjs [baseUrl=http://127.0.0.1:5174] [labAssets=F:/GIT FOLDERS/vantixia-design-lab/assets]
// Passes when, for every moment, with motion and with reduced motion: the loader reports one moment ready,
// the moment mounted from /js/moments/, no page or console error, and the page ends with no hidden text.

import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const base = (process.argv[2] || "http://127.0.0.1:5174").replace(/\/$/, "");
const lab = process.argv[3] || "F:/GIT FOLDERS/vantixia-design-lab/assets";
const MOMENTS = ["word-highlight", "marquee-row", "pinned-chapters", "counter-rolls", "line-carries-colour", "lines-rise", "closing-lift"];
const TYPES = { ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml" };

const failures = [];
const browser = await chromium.launch();
try {
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion });
    // third-party font requests from the lab demos are dropped: the site loads nothing off-origin
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    // the lab's shared demo files (system.css, _demo/*) are read from the lab, read-only
    await context.route(`${base}/__lab/**`, async (route) => {
      const rel = decodeURIComponent(new URL(route.request().url()).pathname.replace(/^\/__lab\//, ""));
      try {
        const body = await readFile(join(lab, rel));
        await route.fulfill({ body, contentType: TYPES[extname(rel)] || "application/octet-stream" });
      } catch {
        await route.fulfill({ status: 404, body: "" });
      }
    });
    for (const id of MOMENTS) {
      const html = (await readFile(join(lab, "moments", id, "demo.html"), "utf8"))
        .replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>/g, "")
        .replace(/(href|src)="\.\.\/\.\.\/system\.css"/g, '$1="/__lab/system.css"')
        .replace(/(href|src)="\.\.\/_demo\//g, '$1="/__lab/moments/_demo/')
        .replace(/(href|src)="\.\.\/moments\.js"/g, '$1="/js/moments/moments.js"')
        .replace(/(href|src)="\.\.\/lib\.js"/g, '$1="/js/moments/lib.js"')
        .replace(/(href|src)="moment\.(js|css)"/g, `$1="/js/moments/${id}/moment.$2"`)
        .replace(/(href|src)="(?!\/|https?:|#|data:)([^"]+\.(?:jpg|png|webp|svg))"/g, `$1="/__lab/moments/${id}/$2"`);
      await context.route(`${base}/__scratch/${id}.html`, (route) => route.fulfill({ body: html, contentType: "text/html" }));

      const page = await context.newPage();
      const errors = [];
      const momentRequests = new Set();
      page.on("pageerror", (e) => errors.push(`pageerror ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`console ${m.text()}`); });
      page.on("request", (r) => { const u = new URL(r.url()); if (u.pathname.startsWith("/js/moments/")) momentRequests.add(u.pathname); });
      page.on("response", (r) => { if (r.status() >= 400 && r.url().includes("/js/")) errors.push(`HTTP ${r.status()} ${r.url()}`); });

      await page.goto(`${base}/__scratch/${id}.html`, { waitUntil: "networkidle" });
      await page.waitForFunction(() => document.documentElement.dataset.momentsReady !== undefined, null, { timeout: 8000 }).catch(() => {});
      await page.evaluate(async () => {
        const step = innerHeight * 0.5;
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
        scrollTo(0, document.documentElement.scrollHeight);
        await new Promise((r) => setTimeout(r, 1500));
      });
      // pinned-chapters opens one step at a time by design: walk its run and require each step's lines visible in turn
      const stepFaults = id !== "pinned-chapters" ? [] : await page.evaluate(async () => {
        const root = document.querySelector("[data-moment]");
        if (!root || !root.classList.contains("is-live")) return [];
        const steps = [...root.querySelectorAll(".mo-pc__step")];
        const top = root.getBoundingClientRect().top + scrollY, run = root.offsetHeight - innerHeight;
        const out = [];
        for (let i = 0; i < steps.length; i++) {
          scrollTo(0, top + run * ((i + 0.5) / steps.length));
          await new Promise((r) => setTimeout(r, 700));
          const p = steps[i].querySelector("p");
          const seen = steps[i].classList.contains("is-on") && p && getComputedStyle(p).opacity !== "0" && p.getBoundingClientRect().height > 0;
          if (!seen) out.push(`step ${i + 1} not open at its scroll position`);
        }
        return out;
      });
      errors.push(...stepFaults);
      const state = await page.evaluate(() => {
        const host = document.querySelector("[data-moment]");
        // text the moment may have hidden: any text-bearing element inside the host left at opacity 0 or visibility hidden
        const hidden = host ? [...host.querySelectorAll("*")].filter((el) => {
          if (!el.textContent.trim() || el.children.length) return false;
          if (el.closest("[aria-hidden='true']") && el.closest("[aria-label]")) return false; // split copies keep a label on the host
          const step = el.closest(".mo-pc__step");
          if (step && host.classList.contains("is-live") && !step.classList.contains("is-on")) return false; // closed step, walked above
          let n = el;
          while (n && n !== document.body) { const cs = getComputedStyle(n); if (cs.opacity === "0" || cs.visibility === "hidden") return true; n = n.parentElement; }
          return false;
        }).map((el) => el.tagName.toLowerCase() + ":" + el.textContent.trim().slice(0, 40)) : ["no host"];
        return {
          ready: document.documentElement.dataset.momentsReady,
          mounted: host?.dataset.momentMounted,
          failed: host?.dataset.momentFailed,
          still: host?.dataset.momentStill || "",
          hidden,
        };
      });
      const ok = state.ready === "1" && state.mounted === "1" && !state.failed && errors.length === 0 && state.hidden.length === 0
        && momentRequests.has(`/js/moments/${id}/moment.js`);
      console.log(`${ok ? "PASS" : "FAIL"} ${id} [${reducedMotion}] ready=${state.ready} mounted=${state.mounted} still=${state.still || "-"} hiddenText=${state.hidden.length}${state.hidden.length ? " " + JSON.stringify(state.hidden) : ""}${errors.length ? " errors=" + errors.join(" | ") : ""}`);
      if (!ok) failures.push(`${id} [${reducedMotion}]`);
      await page.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
}
if (failures.length) { console.error(`FAILED: ${failures.join(", ")}`); process.exit(1); }
console.log("all moments mount from /js/moments/ and end with every word visible");
