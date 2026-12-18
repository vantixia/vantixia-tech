#!/usr/bin/env node
// Measures each self-hosted font against Arial in Chromium, for the metric-matched fallback @font-face rules in css/site.css
// (size-adjust from the advance-width ratio of a mixed-case sample, and of an uppercase one for caps roles; ascent and descent from
// canvas fontBoundingBox; overrides are the web font metrics divided by size-adjust). Needs the local server running.
// Usage: node scripts/font-metrics.mjs [baseUrl=http://127.0.0.1:5174]
import { chromium } from '@playwright/test';
const base = (process.argv[2] || 'http://127.0.0.1:5174').replace(/\/$/, '');
const faces = [
  ['Chakra Petch', 500, 'chakra-petch-latin-500-normal'], ['Chakra Petch', 600, 'chakra-petch-latin-600-normal'], ['Chakra Petch', 700, 'chakra-petch-latin-700-normal'],
  ['IBM Plex Sans', 400, 'ibm-plex-sans-latin-400-normal'], ['IBM Plex Sans', 500, 'ibm-plex-sans-latin-500-normal'], ['IBM Plex Sans', 600, 'ibm-plex-sans-latin-600-normal'],
  ['Orbitron', 700, 'orbitron-latin-700-normal'],
];
const b = await chromium.launch();
const p = await b.newPage();
await p.route(`${base}/__metrics.html`, r => r.fulfill({ body: '<!doctype html><canvas></canvas>', contentType: 'text/html' }));
await p.goto(`${base}/__metrics.html`);
const out = await p.evaluate(async (faces) => {
  const mixed = 'Software built by engineers and broken by security researchers before it ships. We design and build web apps, APIs and cloud platforms 0123456789';
  const upper = mixed.toUpperCase();
  const ctx = document.querySelector('canvas').getContext('2d');
  const res = [];
  for (const [fam, w, file] of faces) {
    const f = new FontFace(fam, `url(/fonts/${file}.woff2)`, { weight: String(w) });
    await f.load(); document.fonts.add(f);
    ctx.font = `${w} 100px "${fam}"`;
    const m = ctx.measureText('Hxg');
    const wm = ctx.measureText(mixed).width, wu = ctx.measureText(upper).width;
    ctx.font = `${w} 100px Arial`;
    const am = ctx.measureText(mixed).width, au = ctx.measureText(upper).width;
    const sizeAdjust = ((wm / am) + (wu / au)) / 2;
    res.push({ fam, w, asc: m.fontBoundingBoxAscent / 100, desc: m.fontBoundingBoxDescent / 100, mixed: wm / am, upper: wu / au, sizeAdjust });
  }
  return res;
}, faces);
for (const r of out) console.log(`${r.fam} ${r.w}: ascent ${r.asc.toFixed(4)} descent ${r.desc.toFixed(4)} width mixed ${r.mixed.toFixed(4)} upper ${r.upper.toFixed(4)} -> size-adjust ${(r.sizeAdjust*100).toFixed(2)}% ascent-override ${(r.asc/r.sizeAdjust*100).toFixed(2)}% descent-override ${(r.desc/r.sizeAdjust*100).toFixed(2)}%`);
await b.close();
