#!/usr/bin/env node
// Renders the 1200x630 social images from an HTML card using the site's own fonts and mark:
//   img/og-default.png   Home: the hero headline
//   img/og-generic.png   inner pages: brand and footer line, no headline
//   img/og-<slug>.png    one per article, with the article title
// Needs the local server running (npm run serve) so fonts and the mark load from the site.
// Usage: node scripts/og-image.mjs [baseUrl=http://127.0.0.1:5173]

import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";

const base = process.argv[2] || "http://127.0.0.1:5173";
const out = (name) => fileURLToPath(new URL(`../img/${name}`, import.meta.url));

const cards = [
  {
    file: "og-default.png",
    headline: "Software Built by Engineers and Broken by Security Researchers Before It Ships",
    foot: "Web / Mobile / APIs / AI / Cloud",
  },
  { file: "og-generic.png", headline: null, foot: "Web / Mobile / APIs / AI / Cloud" },
  {
    file: "og-threat-modelling-new-web-app.png",
    label: "Insights",
    headline: "Threat Modelling a New Web App Before the First Commit",
    foot: "By Rajnish Kumar",
  },
  {
    file: "og-pre-release-security-review.png",
    label: "Insights",
    headline: "What a Pre-release Security Review Actually Checks",
    foot: "By Rajnish Kumar",
  },
  {
    file: "og-shipping-llm-features-safely.png",
    label: "Insights",
    headline: "Shipping LLM Features Safely",
    foot: "By Rajnish Kumar",
  },
];

const html = ({ headline, label, foot }) => `<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/css/site.css">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; background: #0e0d0b; }
  .og { box-sizing: border-box; width: 1200px; height: 630px; padding: 64px 80px;
        display: grid; grid-template-rows: auto 1fr auto; border: 1px solid rgba(236,231,221,.14); }
  .og .brand__mark { height: 34px; }
  .og .brand__word { font-size: 15px; }
  .og__main { align-self: center; }
  .og__label { margin: 0 0 20px; font-family: "IBM Plex Mono", monospace; font-size: 18px; color: #a9a296; }
  .og h1 { max-width: 19ch; font-size: 64px; line-height: 1.04; }
  .og__rule { width: 120px; height: 1px; background: rgba(236,231,221,.3); }
  .og__foot { display: flex; justify-content: space-between; align-items: end;
              padding-top: 24px; border-top: 1px solid rgba(236,231,221,.3);
              font-family: "IBM Plex Mono", monospace; font-size: 18px; color: #a9a296; }
  .og__foot b { font-weight: 400; color: #ece7dd; }
</style></head><body>
<div class="og">
  <span class="brand"><img class="brand__mark" src="/img/vantixia-mark.webp" alt="" width="157" height="120">
  <span class="brand__word">VANTIXIA <span>TECHNOLOGIES</span></span></span>
  <div class="og__main">${label ? `<p class="og__label">${label}</p>` : ""}${headline ? `<h1>${headline}</h1>` : `<div class="og__rule"></div>`}</div>
  <div class="og__foot"><span><b>tech.vantixia.in</b></span><span>${foot}</span></div>
</div></body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(base + "/robots.txt"); // same origin, no CSP, so fonts and the inline card style both load
  for (const card of cards) {
    await page.setContent(html(card), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: out(card.file) });
    console.log(`saved img/${card.file}`);
  }
} finally {
  await browser.close();
}
