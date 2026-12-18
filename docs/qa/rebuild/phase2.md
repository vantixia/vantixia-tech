# Rebuild Phase 2 (Motion Layer), 2026-12-12

Branch `feature/xql-rebuild`. Served by `scripts/serve.mjs` on port 5174.

## Screenshots

`node scripts/qa-rebuild-shoot.mjs docs/qa/rebuild/phase2 http://127.0.0.1:5174`: 22 sitemap pages plus `404.html` at 1440x900 and 390x844, full page (46 PNG files, git-ignored; regenerate with the command). Console errors 0, page errors 0, HTTP errors 0. Section headings below the fold now show in full-page captures (the scroll-driven heading wipe is retired).

Moment frames for the motion review: `node scripts/qa-motion-frames.mjs` writes 39 frames to `docs/qa/rebuild/phase2/motion/` (scrubbed moments at five scroll positions, time-based moments at 30, 250, 600 and 1600 ms after a direct jump in a fresh page, and every moment's reduced-motion finished state).

## Lighthouse 13.8.0

Same method as `baseline.md`: `npx -y lighthouse@13.8.0 <url> [--preset=desktop]` against Playwright's Chromium 1255, headless. Raw JSON in `docs/qa/rebuild/lighthouse-phase2/` (git-ignored).

| Page | Device | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | Baseline performance |
|---|---|---|---|---|---|---|---|---|---|
| Home `/` | Desktop | 99 to 100 (one run of five at 85) | 100 | 100 | 100 | 0.4 s | 0 | 10 to 340 ms | 96 |
| Home `/` | Mobile | **77** | 100 | 100 | 100 | 1.5 s | 0 | 1,060 ms | 79 |
| About `/about/` | Desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms | 100 |
| About `/about/` | Mobile | 98 to 100 | 100 | 100 | 100 | 1.8 s | 0 | 0 to 10 ms | 100 |
| Web Apps `/services/web-apps/` | Desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms | 100 |
| Web Apps `/services/web-apps/` | Mobile | 98 | 100 | 100 | 100 | 1.8 s | 0 | 60 ms | 99 |

Home mobile stays below the 90 budget, as before the rebuild. Its blocking time is the 3D logo start-up (`js/logo3d.js`, and Lighthouse's own evaluation in the same window); see open question 20, owned by Phase 4. The varying Home desktop runs are the same cause.

A first Phase 2 run had About and Web Apps mobile at 94 (TBT 230 to 240 ms). The cause was the new scroll loop: Lenis started at load, and its `<html>` classes restyled the page, and the loop read `scrollY` (which forces layout in Chromium) on its first pass. Lenis now starts on the first wheel and the loop reads layout only when something needs it (commit "perf: the scroll loop forces no layout during page load").

## JS Added (gzip, level 9)

| File | KB | Loaded |
|---|---|---|
| `js/scroll.js` | 3.2 | every page (with `motion.js`) |
| `js/chapters.js` | 2.3 | rebuilt pages (template today) |
| `js/vendor/lenis/lenis.mjs` | 10.0 | desktops with a mouse, on idle |
| `js/moments/lib.js` + `moments.js` | 6.9 | pages with a moment |
| one moment (`moment.js`) | 1.0 to 1.8 | per moment used |
| `js/motion.js` | 5.3 | every page (0.15 KB smaller than before) |

Every page that exists today stays within the 30 KB budget. Home with all seven moments would add about 32.8 KB on a desktop: see open question 23.
