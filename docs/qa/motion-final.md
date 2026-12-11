# Final QA: Brand and Motion Upgrade (U4, 2026-12-11)

Scope: the brand theme and motion work in commits f587f38, b935748 and 8f6483f, checked as a whole before release.

## What Was Checked

- **Playwright suite**, all three projects (chromium, firefox, webkit), one browser at a time, `--workers=1`, against the local preview server.
- **Lighthouse** (CLI, Chrome stable, default simulated throttling, desktop preset and mobile default) on eight pages, served locally on port 5174.
- **Visual pass** (design-critic checklist): viewport captures of Home, Services, How We Work, About, one article (Shipping LLM Features Safely) and the 404 page at 1440 by 900 and 390 by 844, at four to six scroll positions each, after scrolling through so reveals and scroll-driven parts run. 48 captures in `docs/qa/motion/final/`. Each one was looked at for overflow, overlaps, clipped text, contrast, overuse of red and anything broken. The capture script also measured horizontal overflow at every stop and logged console errors, CSP violations and failed requests.
- **Gates**: `npm run sync:check`, `npm run lint`, `npm run build`, en and em dash count in `_site` (Node scan), `npm audit`.

## Results

### Playwright

| Project | Passed | Failed | Skipped |
|---|---|---|---|
| chromium | 97 | 0 | 0 |
| firefox | 97 | 0 | 0 |
| webkit | 95 | 0 | 2 |

The two WebKit skips are the known harness limit: Playwright's WebKit follows Safari's default of skipping links on Tab (keyboard order and skip link tests).

### Lighthouse

| Page | Form | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| / | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.0001 | 0 ms |
| / | mobile | 99 | 100 | 100 | 100 | 1.5 s | 0 | 120 ms |
| /services/ | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.0001 | 0 ms |
| /services/ | mobile | 100 | 100 | 100 | 100 | 1.5 s | 0 | 60 ms |
| /services/web-apps/ | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.0001 | 0 ms |
| /services/web-apps/ | mobile | 99 | 100 | 100 | 100 | 1.5 s | 0 | 90 ms |
| /process/ | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.0001 | 0 ms |
| /process/ | mobile | 100 | 100 | 100 | 100 | 1.5 s | 0 | 50 ms |
| /about/ | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.0001 | 0 ms |
| /about/ | mobile | 99 | 100 | 100 | 100 | 1.5 s | 0 | 100 ms |
| /contact/ | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.0001 | 40 ms |
| /contact/ | mobile | 99 | 100 | 100 | 100 | 1.5 s | 0 | 80 ms |
| /insights/shipping-llm-features-safely/ | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.0003 | 0 ms |
| /insights/shipping-llm-features-safely/ | mobile | 100 | 100 | 100 | 100 | 1.4 s | 0 | 0 ms |
| /404.html | desktop | 100 | 100 | 100 | 66 | 0.3 s | 0.0003 | 0 ms |
| /404.html | mobile | 100 | 100 | 100 | 66 | 1.4 s | 0 | 20 ms |

Every target is met (desktop 95+, mobile 90+, accessibility, best practices and SEO 100, CLS under 0.02) except SEO on the 404 page, which fails only `is-crawlable` because the page carries `<meta name="robots" content="noindex">`. That is correct for an error page and stays as it is.

### Visual Pass

| Page | 1440 | 390 | Notes |
|---|---|---|---|
| Home | Pass | Pass | Hero trace, pinned sequence (Attack step in red, the rest neutral), service ledger, timeline and CTA all render cleanly. Red stays on the attack and security moments only. |
| Services | Pass | Pass | Hero glyph at 15% sits under the lede without reducing legibility; divider glyph slides onto the audit band rule as designed. |
| How We Work | Pass | Pass | Timeline line draws with scroll; Secure node red, others blue. |
| About | Pass | Pass | No overlaps; CVE list wraps cleanly at 390. |
| Article | Pass | Pass | Code blocks scroll inside their own `pre` (intended); no page overflow. Sticky table of contents stays clear of the prose. |
| 404 | Fixed | Fixed | See issue 2 below. |
| Footer (all pages) | Fixed | Pass | See issue 1 below. |

Horizontal overflow: 0 at every capture. Console errors: 0, apart from the browser's own log line for the 404 document status on the 404 capture (expected). CSP violations: 0. Failed requests: 0.

### Gates

| Gate | Result |
|---|---|
| `npm run sync:check` | 23 pages, 0 out of date |
| `npm run lint` | Passed, 23 pages, 52 public files |
| `npm run build` | Passed |
| En and em dashes in `_site` | 0 |
| `npm audit` | 0 vulnerabilities |

## Issues Found and Fixed

1. **Footer base line misaligned (1440).** The copyright sat about 9px above the legal links, because the links carry a 2.75rem tap target and the row aligned to the top. `.site-footer__base` now centres its items.
2. **Text link stretched across the row on phones.** In `.btn-row` below 30rem every `.btn` took the full width, including `.btn--text`, so the "Contact us" arrow drifted to the far right edge (404, and every page with a text link in a button row). Text links now keep their own width; filled and outline buttons still stack at full width.
3. **No route to the Services overview in the footer.** With JS unavailable on narrow screens the footer is the only navigation, and it linked every service page but not `/services/`. Added "All Services" at the top of the footer Services list; `npm run sync` applied it to all 23 pages.
4. **Dead CSS removed.** `.figure-line .fig-flow` and its `fig-draw` keyframes had no markup left using them.
5. **WebKit failure in the row focus ring test.** The test reached the link with Shift+Tab then Tab, which WebKit's harness skips for links (the same Safari setting behind the known skips), so focus never arrived. On WebKit the test now presses a key to enter keyboard modality and then focuses the link, which matches `:focus-visible` exactly as Tab would. The assertion is unchanged, and all browsers now also check that the link really is `:focus-visible`, so the test is stricter than before.

## Not Changed

- 404 SEO score 66 (`noindex` on purpose, see above).
- The `.figure-line` component styles stay: they are documented in `docs/design-system.md` as a reusable figure, even though no page uses one at present.
