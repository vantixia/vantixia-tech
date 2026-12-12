# Rebuild Phase 5 (Inner Pages on the Chapter System), 2026-12-12

Branch `feature/xql-rebuild`. Served by `scripts/serve.mjs` on port 5174. Screenshots: `docs/qa/rebuild/phase5/` (every page at 1440 and 390; PNGs are git-ignored).

## What Was Built

| Task | What | Verification |
|---|---|---|
| 5.1 Services overview and 8 service pages | Chapters (ink hero, paper deliverables, process and stack, ink security, paper related, reading and questions, ink close) and the sticky diagram: `[data-build]` on the overview (a diagram per service, all eight rows keep their two facts) and `[data-build data-diagram="n"]` on a service page (deliverables as rows, that service's one diagram). `js/site/diagrams.js` (renamed from `home.js`) drew all of them; lab `diagrams/` deleted (open question 33) | `tests/e2e/inner-pages.spec.ts` (RED on the old markup, GREEN after); text-diff guard `scripts/qa-text-diff.mjs` |
| 5.2 How We Work | Seven-stage `data-timeline` (line fills blue, Secure red) on paper, communication on ink | same |
| 5.3 Engagements | Models and comparison table on paper, how to choose on ink, no moment | same |
| 5.4 About | `word-highlight` on the practice statement (ink), founder and principles on paper, the two practices on ink | same, plus CLS 0 after the fix below |
| 5.5 FAQ | Six groups, security on ink, accordion only | `faq.spec.ts` green unchanged |
| 5.6 Contact | Form chapter on paper; `js/contact.js`, EmailJS flow and CSP unchanged | `contact.spec.ts` green unchanged |
| 5.7 Insights index and 3 articles | Index and article text on paper, close on ink; reading progress unchanged | pages spec |
| 5.8 Legal pages and 404 | Legal text on paper inside the chapter; wording untouched; 404 is one ink chapter with the V trace | text diff "same" |

Every page: ink hero first, every direct child of `main` a chapter with an id, `chapters.js` loaded (header takes the chapter's ground), edge rail on pages with four or more chapters, close chapter. No retired markup (`page-hero--v`, `cta-band`, `section--v`, `data-parallax`, `.section`, `.section-head`, `.section-label`, `.rail-offset`).

## Verification

- Content guard (`node scripts/qa-text-diff.mjs HEAD~3`): visible words of `main` and every JSON-LD block identical on all 23 pages, except the eight decorative `aria-hidden` ledger numerals on the Services overview.
- `tests/e2e/inner-pages.spec.ts` chapters, rail and moments checks: 69 of 69 on the first full run (65 plus the 404 case after one test fix), overflow and JavaScript-off checks per page via `scripts/qa-inner-sweep.mjs` (one browser, 296 checks, 0 problems; the Playwright version of those tests ran one launch per test and took about an hour on this machine).
- Rest of the chromium suite on 5174 (everything except `inner:` and `pages:`): 82 of 82. `pages:` at 1440 for all 22 sitemap pages: 22 of 22.
- Screenshots: 46 files, 0 console errors, 0 page errors, 0 HTTP errors.
- Legacy CSS removal: PNG bytes of nine pages at 1440 and 390 identical before and after (`site.css` 150 KB to 143 KB, 6,087 to about 5,500 lines).

## Added JS (gzip level 9, `node scripts/qa-js-budget.mjs`)

| Page | Bytes | Note |
|---|---|---|
| Home, desktop with mouse | 29,597 | was 29,576 by the same method (+21 B; the recorded Phase 4 figure 29,919 becomes 29,940, under 30,000) |
| Service page, desktop | 18,506 | scroll, chapters, Lenis, diagrams |
| About, desktop | 23,702 | plus the moments core and word-highlight |
| Chapter page without moments, desktop / phone | 15,546 / 5,483 | |

## Lighthouse 13.8.0 (headless Chromium, three runs each, `scripts/qa-lh-set.mjs`; raw JSON git-ignored)

| Page | Device | Performance per run | Median | A11y | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| About | Desktop | 100, 100, 100 | 100 | 100 | 0.4 s | 0 | 0 to 10 ms |
| About | Mobile | 100, 97, 91 | 97 | 100 | 1.5 to 2.1 s | 0 | 0 to 320 ms |
| Web Apps | Desktop | 100, 100, 100 | 100 | 100 | 0.4 s | 0 | 0 |
| Web Apps | Mobile | 100, 100, 100 | 100 | 100 | 1.5 s | 0 | 0 |
| Insights article (shipping LLM features) | Desktop | 100, 100, 100 | 100 | 100 | 0.4 s | 0 | 0 |
| Insights article | Mobile | 100, 100, 95 | 100 | 100 | 1.5 to 1.8 s | 0 | 0 to 200 ms |
| Contact | Desktop | 100, 100, 100 | 100 | 100 | 0.4 s | 0 | 0 |
| Contact | Mobile | 100, 98, 100 | 100 | 100 | 1.5 to 1.8 s | 0 | 0 to 40 ms |

Budgets met: desktop 95+, mobile 90+, CLS 0, LCP under 2.5 s. The low mobile runs (91, 95) are single post-font-swap long tasks, the same noise as Home in Phase 4.

A first set of runs found CLS 0.064 on About: the word-highlight paragraph was sized by the moment's own CSS, which loads with its script after first paint, so the centred statement grew when it mounted. The text rules are now also in `site.css` (`.statement__body[data-moment] .mo-wh__text`); CLS is 0 on About and Web Apps (layout-shift observer) and in the runs below.

## Impeccable

Live scans (`impeccable detect` against 5174) of About, a service page and the threat-modelling article:

- `kicker-above-heading` (the owner's eyebrow style) and `wide-tracking` (footer base bar, breadcrumbs: owner spec): ignored with those reasons, as for Home.
- `line-length` on About `p.section-foot-link`: real; closing lines now read at 58ch (`.section-foot`, `.section-foot-link`). Fixed.
- `straggler` on article lists: real; `text-wrap: pretty` now covers `li`. Fixed.
- `flat-type-hierarchy` on the threat-modelling article: static-scan false positive (clamp sizes unresolved); the live scan does not report it, and h2 and body are far apart (2rem to 2.6rem against 1.02rem).
- `line-length` on article body (about 90 characters): the vantixia.in prose spec sets 76ch; kept (owner spec), recorded here.
- `cramped-padding` on `404.html` (hook flag after the 404 became a chapter): static-scan false positive. The scan cannot resolve `padding-block: var(--space-9)` on `.chapter.not-found` or the `.wrap` gutter; in Chromium the content sits 64 px or more from every band edge at 1440 and 390. Ignored with that reason in `.impeccable/config.json` (local, git-ignored).
- `cramped-padding` on `div.table-scroll` in the articles: scroll wrapper, cells carry the padding; ignored.

## Carry-overs

- Diagram module (open question 19): settled, open question 33.
- Pinned-chapters 4:3 crop: moot, `pinned-chapters` is not used (open question 35).
- Flat type hierarchy, line length, kicker: see Impeccable above.
- Unused legacy CSS removed (`.section*`, `.cta-band*`, `.service-index*`, `.process-line`, the V decorations, two parallax keyframes).
- Home stays untouched in behaviour; the only Home change is the script path `js/site/diagrams.js`.

## Not Done in Phase 5

`design-critic` and `impeccable-motion-reviewer` agent runs (left to Phase 6 with the other reviewers, as in Phases 3 and 4); the `data-parallax="hero"` and `data-reveal` code paths in `js/motion.js` still serve Home's hero and timeline, so none was deleted; pixel review at 1024 and 768 of inner pages was by the overflow sweep, not by eye.
