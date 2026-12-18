# Phase 6 Record: Quality Gates

Server on :5174. Records and raw output are in `docs/qa/rebuild/phase6/`.

## Results

| Check | Result |
|---|---|
| sync, sync:check, lint, typecheck, build | pass |
| Chromium e2e (all specs; the two slow "every page" motion tests run alone) | all pass |
| Firefox e2e (spec by spec) | all pass after one test fix (font-family match accepts unquoted names) |
| WebKit e2e (spec by spec) | all pass; rail Tab test skipped (WebKit Tab skips links), as keyboard.spec |
| Overflow | real bug found: Home scrollWidth 1459 at 1440 (hero mark layers); fixed with `.chapter { overflow-x: clip }`; `overflow.spec.ts` RED then GREEN; sweep of 23 pages x 5 widths: 0 problems |
| Lighthouse, 10 pages, 3 runs each (`lighthouse-phase6/`) | desktop 100 on every page (one 100 median each); mobile medians 96 to 100; CLS 0 everywhere; LCP 0.4 s desktop, 1.5 to 2.1 s mobile |
| Home added JS (gzip, desktop with mouse) | 29,597 B of 30,000 |
| taste-skill gate | 94 FAIL, round 1, see open question 37 |
| design-critic | verdict "fix first": two defects fixed (section-foot indent, 44 px marquee links); others in open questions 38 to 41 |
| impeccable-motion-reviewer | 18 filmstrips; fixed orbit lights over the core label; counter notes in 40 |
| tight-leading (impeccable hook) | display headings only; statement paragraph 1.3 on phones |

## Not done

Real-GPU Performance trace; ecc a11y/code/typescript/security reviewer agents (security and CSP checked by hand: no inline scripts, no eval, CSP `script-src 'self'`, one `innerHTML` with a static icon); forced-colours and 200 percent zoom walkthroughs (reflow at 320 is covered by a11y.spec); Lighthouse for the legal, 404 and remaining article pages beyond the ten run.
