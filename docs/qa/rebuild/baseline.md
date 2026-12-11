# Rebuild Baseline (Before), 2026-12-11

Branch `feature/xql-rebuild` at `c467493`, before any rebuild change. Served by `scripts/serve.mjs` on port 5174 (same allow-list as GitHub Pages).

## Screenshots

`node scripts/qa-rebuild-shoot.mjs docs/qa/rebuild/before http://127.0.0.1:5174`: every sitemap page (22) plus `404.html`, at 1440x900 and 390x844, full page: 46 files in `docs/qa/rebuild/before/` (PNG, git-ignored, regenerate with the command). Console errors 0, page errors 0, HTTP errors 0.

The plan said 25 pages; the site has 23 (22 in the sitemap plus the 404).

## Lighthouse 13.8.0

Run with `npx -y lighthouse@13.8.0 <url> [--preset=desktop]` against Playwright's Chromium 1255, headless, one run each. Raw JSON in `docs/qa/rebuild/lighthouse-before/` (git-ignored).

| Page | Device | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | FCP |
|---|---|---|---|---|---|---|---|---|---|
| Home `/` | Desktop | 96 | 100 | 100 | 100 | 0.5 s | 0 | 170 ms | 0.5 s |
| Home `/` | Mobile | **79** | 100 | 100 | 100 | 1.7 s | 0 | 860 ms | 1.7 s |
| About `/about/` | Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 | 0 ms | 0.5 s |
| About `/about/` | Mobile | 100 | 100 | 100 | 100 | 1.4 s | 0 | 0 ms | 1.4 s |
| Web Apps `/services/web-apps/` | Desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms | 0.4 s |
| Web Apps `/services/web-apps/` | Mobile | 99 | 100 | 100 | 100 | 1.7 s | 0 | 50 ms | 1.7 s |

Finding: Home mobile already misses the 90 budget before the rebuild. The cost is Total Blocking Time (860 ms under 4x CPU throttle), which comes from the 3D logo start-up (OGL plus the 59 KB mesh in `js/logo-mesh.js`); the pages without the logo score 99 to 100. Phase 4 (docking) and Phase 6 (performance) must bring this to 90 or better, for example by deferring the logo start until after first input or idle.
