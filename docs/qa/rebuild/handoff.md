# Scroll-Story Rebuild: Hand-Off for the Owner, 2026-12-18

Branch `feature/xql-rebuild`, local commits only. Nothing has been pushed, GitHub Pages is not enabled, and DNS and the custom domain are unchanged. The cyberxield and vantixia-design-lab repos were only read.

Contract: `docs/superpowers/specs/2026-12-11-xql-rebuild-design.md`. Plan: `docs/superpowers/plans/2026-12-11-xql-rebuild-plan.md`. Summary in the site plan: `docs/site-plan.md` section 11. Design reference: `docs/design-system.md` ("Shipped State" at the top). How to run and check the site: `README.md`.

## Phases and Commits

| Phase | What | Commits | Record |
|---|---|---|---|
| 0 Baseline and tooling | Before screenshots and Lighthouse, TypeScript 7 type check, Lenis vendored, design-lab motion core copied | 71d68af, 1ec64cd, eb748ce, aabfa1d | `baseline.md` |
| 1 Design system | Layered tokens with ink and paper chapters, vantixia.in type, header theme and edge rail, page template | 648d1f0, af85f84, 8c4e459, 3f58cb1, 73f3de4 | `.handoff/REBUILD.md` ledger |
| 2 Motion layer | One scroll loop with Lenis on desktop wheel only, moments loader, words never hidden to be revealed | 1e8742f, 90082c8, 772dfda, 8c83316, accddc4, 1653324 | `phase2.md` |
| 3 Home rebuild | Twelve ink and paper chapters, three moments, hand-drawn diagrams | 1bb7481, 220d947, 74f2466, d2f5d63, 32565bd, 6cbfb18 | `phase3.md` |
| 4 3D docking | Stage API, canvas hand-over into Built, Then Broken, delayed logo start, fallbacks | 403157f, 18413ba, c78e0da | `phase4.md` |
| 5 Inner pages | All 22 other pages on the chapter system, sticky service diagrams, About statement, legacy CSS removed | 92a4b2a, d832d29, 6651eed, cd34882, 13cdf93, 8c06694 | `phase5.md` |
| 6 Quality gates | Overflow fix, leading, tap targets, marquee focus, three engines, Lighthouse set, design-critic and motion review fixes | e0bf009, cee75a4, 1ba4694, bf72724, 6186b36, 6652d81, 8a1fe46, 1813576, 5aca973, 96f294a, 31c3a97 | `phase6.md` |
| 7 Docs and hand-off | Site plan section 11, design system, README, after screenshots, this file | see `git log` (the commit that adds this file) | this file |

## Budgets

| Budget | Target | Result |
|---|---|---|
| Lighthouse desktop (10 pages, 3 runs, 13.8.0) | 95+ | median 100 on every page |
| Lighthouse mobile | 90+ | medians: Home 97, About 98, Insights article 98, Privacy 98, FAQ 98, Services 100, Web Apps 100, How We Work 100, Contact 100, Insights 100 |
| CLS | 0 | 0 on every run |
| LCP | under 2.5 s | 0.4 s desktop, 1.5 to 2.1 s mobile |
| Added JS on Home (gzip, desktop with a mouse, excluding the logo) | 30,000 B | 29,597 B (`scripts/qa-js-budget.mjs`) |
| Added JS, other pages (desktop) | | service page 18,506 B, About 23,702 B, page without moments 15,546 B (phone 5,483 B) |
| 3D logo (logo3d, mesh, OGL, loader) | 40 KB gzip | about 35.2 KB |
| WebGL contexts | 1 | 1 across hero, dock, parked and back |

Before the rebuild Home mobile scored 79 (`baseline.md`); it is now 97 (median).

## Screenshots

`node scripts/qa-rebuild-shoot.mjs docs/qa/rebuild/after http://127.0.0.1:5174`: 46 full-page shots (22 sitemap pages plus the 404, at 1440 and 390) in `docs/qa/rebuild/after/`, with 0 console errors, 0 page errors and 0 HTTP errors. Compare with the same set in `docs/qa/rebuild/before/`. Both folders are git-ignored; rerun the command to regenerate them. Home at 1440 grew from 11,398 px to 14,668 px tall (twelve chapters of one to two screens instead of stacked sections).

## Not Done

- Real-GPU Performance trace of the live 3D mark (no headed GPU Chrome here; software GL measured 54 to 60 fps with under 0.3 ms of JS a frame).
- ecc a11y, code, TypeScript and security reviewer agents (security and CSP were checked by hand: no inline scripts, no eval, CSP `script-src 'self'`).
- Forced-colours and 200 percent zoom walkthroughs (reflow at 320 is covered by `a11y.spec.ts`).
- Lighthouse for the remaining legal pages, the 404 and the two other articles (ten pages were run).
- Pixel review of inner pages at 1024 and 768 by eye (covered by the overflow sweep only).
- The `data-parallax="hero"` and `data-reveal` code paths in `js/motion.js` still serve Home's hero and the timelines, so they were kept.
- The taste-skill gate fails (open question 37). The `.taste-skill/` folder left by Phase 6 is untracked and was not touched.

## Open Questions 19 to 42 (Full Text in `docs/open-questions.md`)

19. JS budget versus the lab's 30 KB `diagram.js`: settled by 24 and 33 (not used).
20. Home mobile was 79 before the rebuild: settled by 28 (now 97).
21. Four font faces preloaded instead of one, for CLS 0: keep, or go back to one and accept CLS about 0.005?
22. 404 gradient uses text-safe tints, not the pure mark blue (2.48:1): keep?
23. JS budget with all seven moments would be 2.8 KB over: settled by 25 (three moments, 29.6 KB).
24. Home diagrams are hand-drawn SVG, not the lab module: keep?
25. Home carries three moments, not seven: keep?
26. No contact form on the Home close (would widen Home's CSP and load EmailJS): keep?
27. Founder facts appear twice on Home (hero and Proof), verbatim from vantixia.in: confirm.
28. The 3D mark starts 3 s after load: keep, or rise earlier?
29. The mark docks by a canvas hand-over, not by travelling across chapters 2 and 3: keep?
30. Docking on the pinned layout only; phones keep the mark in the hero: keep?
31. Sketch stage is a run-time feature-edge wireframe, 1 px lines: keep?
32. Attack split uses the hero's subtle amplitude: keep, or split further?
33. Lab `diagram.js` deleted; services use the hand-drawn diagrams: keep, or rebuild the richer lab look?
34. Inner page h1s stay single phrases (no invented second sentence): keep, or write one per page?
35. Inner page moments: About `word-highlight`, How We Work timeline, Contact none: confirm.
36. Grounds: paper for building and long text (articles, legal), ink for breaking: confirm, or articles on ink?
37. The taste-skill gate (94 FAILs on Home) cannot pass without abandoning the approved design: may it stay failing?
38. Hero mark on phones sits below the first screen: keep, or move it above the headline?
39. Copy repeats (founder facts, tagline, red "Then it ships."): keep?
40. Counter roll "10+" shows a small gap after the 1: keep, or spend Home's last 400 bytes of JS on per-column widths?
41. Large empty bands in Statement and the CVE strip (chapter height rule): keep?
42. Engine notes: WebKit skips links on Tab, so the rail Tab test is skipped there; no real-GPU trace. For information.

The taste-skill gate question (37) is the one decision that blocks a "gate passed" claim: the gate rejects scroll-linked and pinned motion, scroll reveals, WebGL and text-only chapters, which is the design you approved. Real defects it found (sideways overflow, footer tap width, marquee focus) were fixed.

## Before Launch (Unchanged From Earlier Questions)

Questions 1 to 18 in `docs/open-questions.md` still stand (cal.com link, legal text, EmailJS allow-list and captcha, GitHub org and repo visibility, parent site link). Publishing needs your go-ahead: merge to `main`, enable Pages with "GitHub Actions" as the source, then add the DNS record.

## Gate for This Commit

Run on 2026-12-18 against a server on port 5174: `npm run sync` (23 pages, 0 updated), `npm run sync:check` (0 out of date), `npm run lint` (23 pages, 91 public files, pass), `npm run typecheck` (pass), `npm run build` (pass; the open `TODO(rajnish)` notes are printed and stripped as designed), Chromium e2e 349 of 349 passed in 7.0 minutes. Firefox and WebKit were last run spec by spec in Phase 6 (`phase6/e2e-engines.txt`); Phase 7 changed documentation only.
