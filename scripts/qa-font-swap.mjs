#!/usr/bin/env node
// Finds which web font moves a block when it swaps in (a layout-shift source): loads the page once with every font,
// then once with each font file blocked (its metric-matched fallback renders instead), and reports how far the
// block's children move or resize. Needs the local server running.
// Usage: node scripts/qa-font-swap.mjs <path> <selector> [width=1350] [baseUrl=http://127.0.0.1:5174]
import { chromium } from '@playwright/test';
import { readdirSync } from 'node:fs';

const [path = '/', sel = 'main', width = '1350', base = 'http://127.0.0.1:5174'] = process.argv.slice(2);
const fonts = readdirSync('fonts').filter((f) => f.endsWith('.woff2'));
const browser = await chromium.launch();
const measure = async (block) => {
  const ctx = await browser.newContext({ viewport: { width: Number(width), height: 900 } });
  if (block) await ctx.route(`**/fonts/${block}`, (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const boxes = await page.evaluate((s) => [...document.querySelectorAll(`${s} *`)].map((el) => {
    const r = el.getBoundingClientRect();
    return [el.tagName.toLowerCase() + '.' + (el.className || '').toString().split(' ')[0], Math.round(r.top), Math.round(r.height)];
  }), sel);
  await ctx.close();
  return boxes;
};
const ref = await measure(null);
for (const f of fonts) {
  const got = await measure(f);
  const moved = got.map((b, i) => [b[0], b[1] - ref[i][1], b[2] - ref[i][2]]).filter(([, dt, dh]) => (process.env.RESIZED ? false : Math.abs(dt) > 1) || Math.abs(dh) > 1);
  console.log(`${f}: ${moved.length} elements move${moved.length ? ' e.g. ' + moved.slice(0, 4).map((m) => `${m[0]} top${m[1] >= 0 ? '+' : ''}${m[1]} h${m[2] >= 0 ? '+' : ''}${m[2]}`).join(', ') : ''}`);
}
await browser.close();
