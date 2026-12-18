# Rebuild Phase 3 (Home Page as Twelve Chapters), 2026-12-12

Branch `feature/xql-rebuild`. Served by `scripts/serve.mjs` on port 5174.

## Chapters

| # | Chapter (id) | Ground | Moment or script |
|---|---|---|---|
| 1 | Hero (`ch-hero`) | ink | 3D mark mount unchanged; two-sentence H1, fact row 7, 9, 10+ |
| 2 | What We Do (`ch-statement`) | ink | `word-highlight` |
| 3 | Published CVEs (`ch-cves`) | ink | `marquee-row` (pause button, inert clone) |
| 4 | Built, Then Broken (`ch-built`) | ink | the site's pinned sequence (`data-sequence`), 2D figure |
| 5 | What We Build (`ch-build`) | paper | `js/site/home.js`: sticky diagram per service |
| 6 | The Difference (`ch-difference`) | ink | `js/site/home.js`: orbit draws and pulses once |
| 7 | Seven Stages (`ch-stages`) | paper | `data-timeline` (line fills blue, Secure red) |
| 8 | Proof (`ch-proof`) | ink | `counter-rolls`; seven CVE cards and the GCVE link |
| 9 | Engagements (`ch-engage`) | paper | hover lift only |
| 10 | Founder (`ch-founder`) | ink | none (plain pull line, not a quotation) |
| 11 | Questions and Insights (`ch-questions`) | paper | accordion |
| 12 | Contact close (`ch-close`) | ink | none; links to `/contact/` for the form |

`tests/e2e/home.spec.ts` (13 checks): twelve chapters in order on their grounds, one h1, one rail link each, at most two screens at 1440x900 (the pinned chapter excepted), no overflow at 1440, 1024, 768, 390 and 320, the header theme follows each chapter, the proof figures, the seven CVE links, three moments and no other, JavaScript off, reduced motion.

## Screenshots

`node scripts/qa-home-chapters.mjs docs/qa/rebuild/phase3 http://127.0.0.1:5174 1440 390 320 768` writes one PNG per chapter and width (48 files, git-ignored). Full-page shots of every page: `node scripts/qa-rebuild-shoot.mjs docs/qa/rebuild/phase3 http://127.0.0.1:5174`.

## Lighthouse 13.8.0 (Home, headless Chromium 1255, one run each)

| Device | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Desktop | 84, 93, 100 (three runs) | 100 | 100 | 100 | 0.4 s | 0 | 30 to 360 ms |
| Mobile | 78, 75 (two runs) | 100 | 100 | 100 | 1.7 to 2.1 s | 0 | 810 to 1,170 ms |

Phase 2 recorded Home desktop 99 to 100 (one run in five at 85) and mobile 77. The spread is the same cause as before: the 3D logo start-up (`js/logo3d.js`, 140 to 300 ms of scripting) lands in or out of the measuring window. Open question 20 stays with Phase 4; the logo's load order is unchanged. A first desktop run measured accessibility 93 (service descriptions dimmed to 2.79:1 and `aria-label` on a bare `p`); both are fixed (commit "fix: Home contrast ...") and accessibility is 100.

## JS Added on Home (gzip, level 9)

| File | Bytes | Loaded |
|---|---|---|
| `js/vendor/lenis/lenis.mjs` | 10,047 | desktops with a mouse, on idle |
| `js/scroll.js` | 3,186 | every page |
| `js/chapters.js` | 2,349 | Home and chapter pages |
| `js/moments/lib.js` and `moments.js` | 7,187 | pages with a moment |
| `word-highlight`, `marquee-row`, `counter-rolls` | 3,946 | Home |
| `js/site/home.js` | 2,952 | Home |
| Total desktop with mouse | 29,667 (29.0 KiB) | under the 30 KB budget |
| Total on a phone (no Lenis) | 19,621 | |

`js/motion.js` is 0.15 KB smaller than before the rebuild, so net is slightly lower. The diagram module `diagram.js` (30.3 KB) is not loaded. Open question 23 is settled for Home without a build step: three moments, not seven (open question 25).

## Impeccable

Static scans of `css/site.css`, `DESIGN.md`, `index.html` and `js/site/home.js` are clean. Seven `design-system-font-size` advisories were fixed by giving the new display steps tokens and DESIGN.md typography entries. The live scan of `/` still lists `kicker-above-heading` (the owner's eyebrow style) and `wide-tracking` (footer base, owner spec) because file-scoped ignores do not apply to a URL scan; both are ignored for `index.html` with reasons in `.impeccable/config.json` (local, git-ignored). The one straggler advisory ("week.") is fixed with `text-wrap: pretty` on card facts.
