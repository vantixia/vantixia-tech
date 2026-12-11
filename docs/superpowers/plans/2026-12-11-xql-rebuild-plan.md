# Implementation Plan: Scroll-Story Rebuild of tech.vantixia.in

Design: `docs/superpowers/specs/2026-12-11-xql-rebuild-design.md` (read it first; it is the contract).
Status: DRAFT. Do not start Phase 1 until the owner approves the design doc.
Branch: `feature/xql-rebuild`, created from `docs/xql-rebuild-plan` (it holds these docs). Commit at the end of every task. Never push.

Each task names the skill or agent that runs it. "Verify" lines are the done criteria; a task is not done until they pass.

---

## Phase 0: Baseline and Tooling (half a day)

0.1 **Baseline capture** (`ecc:browser-qa`): run `npm run serve`, shoot every page at 1440 and 390 into `docs/qa/rebuild/before/`, run Lighthouse desktop and mobile on Home, About, a service page; save scores to `docs/qa/rebuild/baseline.md`.
Verify: 25 pages shot, scores recorded.

0.2 **Type checking for vanilla JS** (`typescript-lsp`): add `jsconfig.json` (`checkJs: true`, `strict: true`, `module: esnext`, `target: es2022`, `lib: dom, es2022`), add `// @ts-check` to new modules only. Add `npm run typecheck` (`tsc -p jsconfig.json --noEmit`, `typescript` pinned as a devDependency after `npm view typescript version`).
Verify: `npm run typecheck` passes on the new files.

0.3 **Vendor Lenis** (`ecc:search-first`): `npm view lenis version license` (1.3.30, MIT at planning time), copy `lenis/dist/lenis.mjs` to `js/vendor/lenis/` with its licence file; record in `docs/asset-licences.md`.
Verify: no CDN, CSP unchanged.

0.4 **Copy design-lab motion core** (`feature-dev:code-explorer` to read, then copy): `moments/lib.js`, `moments/moments.js` and the seven moments in the design doc section 8 into `js/moments/`, plus `diagrams/diagram.js`, `diagram.css`, `presets.json` into `js/diagrams/`. Keep headers; note origin commit of the design lab.
Verify: each moment's `demo.html` pattern works on a scratch page served locally.

## Phase 1: Design System (1 day)

1.1 **Tokens and chapters** (`impeccable` "design system" mode, `ui-ux-pro-max:design-system`): rewrite `css/site.css` from base into layers: `tokens`, `base`, `chapter` (`[data-chapter="ink"|"paper"]` swaps ground, text, muted, line, button tokens), `layout` (`.wrap`, grid, section heights `--h:1|2`), `components`, `moments`, `utilities`. Contrast checked for every text token on both grounds.
Verify: `docs/design-system.md` rewritten with the token table and contrast ratios; impeccable writes `DESIGN.md`.

1.2 **Type scale** (`frontend-design`): Instrument Sans display at a modular scale (clamp based), two-tone heading component (`.h-two > span.h-two__rest`), Newsreader quote and article styles, Plex Mono data style.
Verify: a type specimen page in `docs/qa/rebuild/type.html` (not published).

1.3 **Header, edge rail, theme switching** (`ecc:frontend-patterns`): header compacts after the hero; `js/chapters.js` observes chapters and sets `data-theme` on `<html>`; edge rail `<nav>` with `aria-current`, keyboard reachable, hidden under 64rem.
Verify: Playwright test: theme flips at chapter boundaries; rail links move focus to the chapter heading.

1.4 **Page template** (`impeccable` craft): new `docs/page-template.html` with ink hero, chapter stubs, header and footer markers for `scripts/sync-partials.mjs`; update `partials/header.html` and `partials/footer.html` to the new system.
Verify: `npm run sync:check` and `npm run lint` pass.

## Phase 2: Motion Layer (1 day)

2.1 **Scroll engine** (`ecc:motion-foundations`): `js/scroll.js` starts Lenis only on `(hover: hover) and (pointer: fine)` and without reduced motion; exposes one rAF loop and the scroll progress to moments; native scroll everywhere else.
Verify: wheel, keyboard (Space, PgDn, Home/End), anchor links and find-in-page all work; touch devices use native scroll.

2.2 **Moment loader** (`ecc:motion-patterns`): `js/motion.js` rewritten to mount moments by `data-moment="word-highlight"` attributes through `js/moments/moments.js`; every moment shows its finished state under reduced motion and without JS.
Verify: Playwright with `reducedMotion: 'reduce'` finds every text visible; JS disabled shows all content.

2.3 **Rules enforcement**: no fade-in on cards or sections, no text parallax, transform and opacity only (plus existing stroke draws).
Verify: `impeccable:impeccable-motion-reviewer` pass on a scratch page using every moment.

## Phase 3: Home Page Rebuild (2 days)

Build chapter by chapter in the order of the design doc section 6; each is its own commit. Copy is moved from the current `index.html` unchanged unless the design doc says otherwise; no new facts.

3.1 Hero (ink) with the existing 3D logo mount untouched. 3.2 Statement with word-highlight. 3.3 CVE marquee with pause. 3.4 Built, Then Broken pinned (2D first; 3D docking is Phase 4). 3.5 What We Build sticky diagram list (`21st-ui-explore` for sticky-scroll pattern research only). 3.6 The Difference orbit. 3.7 Seven Stages line. 3.8 Proof numbers and CVE cards. 3.9 Engagements. 3.10 Founder. 3.11 FAQ and Insights. 3.12 Contact close.

Tools per chapter: `frontend-design` and `impeccable` (craft) to build, `taste-skill` checklist for each chapter, screenshot at 1440 and 390 after each.
Verify per chapter: one or two screens tall at 1440x900, no neighbour heading peeking, works at 390, reduced motion finished state, no console errors.

## Phase 4: 3D Logo Docking (1.5 days)

4.1 **Stage API in `js/logo3d.js`** (`ecc:architect` to review the design first): add `setStage(name, t)` for `sketch | build | test | attack | release` driving existing materials (wireframe edges, solid, scan line, red-family offset already used by the scroll split, recombine). Keep tilt, drag, idle and fallbacks.
4.2 **Docking**: one canvas; while the hero is in view it sits in the hero figure; through chapter 4 it moves (fixed position, scroll-mapped transform) into the pinned figure; past chapter 4 it parks and stops rendering. Off-screen = paused.
4.3 **Fallbacks**: no WebGL, reduced motion, Save-Data, low memory: the 2D SVG sequence from today's site plays instead.
Verify: frame captures for each stage reviewed by `impeccable:impeccable-motion-reviewer`; 60fps on a mid laptop (Performance trace with chrome-devtools MCP); one WebGL context only.

## Phase 5: Inner Pages (2 days)

5.1 Services overview and the 8 service pages (shared sticky diagram component, one preset per service, relabelled). 5.2 How We Work. 5.3 Engagements. 5.4 About. 5.5 FAQ. 5.6 Contact (existing `js/contact.js` and EmailJS flow unchanged; re-test it). 5.7 Insights index and 3 articles. 5.8 Legal pages and 404.
Verify per page: moments within the per-page limit in the design doc section 7; `npm run sync:check`, `npm run lint`, `npm run build` pass.

## Phase 6: Quality Gates (1 day)

6.1 `taste-skill` gate (`gate.mjs`) on Home and two inner pages; waive with reasons where the brief overrides it (3D logo, Title-case, more than two moments on Home) in `.taste-skill/waivers.json`.
6.2 `impeccable` critique and audit, then `design-critic` agent for AI-generic patterns.
6.3 `ecc:a11y-architect` WCAG 2.2 AA review; keyboard walk of every page.
6.4 `ecc:e2e-runner`: extend the Playwright suite (Chromium, Firefox, WebKit; WebGL on and off; reduced motion; 390 and 1440).
6.5 Lighthouse desktop and mobile on 5 pages; `ecc:performance-optimizer` if any budget misses.
6.6 `ecc:code-reviewer`, `ecc:typescript-reviewer` and `ecc:security-reviewer` (CSP, form, no inline scripts).
Verify: all budgets in the design doc section 9 met; reports in `docs/qa/rebuild/`.

## Phase 7: Docs and Hand-Off (half a day)

7.1 Update `docs/site-plan.md` (new section 11 pointing to the design doc), `docs/design-system.md`, README.
7.2 Before/after screenshots in `docs/qa/rebuild/after/`.
7.3 Local commits only; summary for the owner with every open question. No push, no DNS.

---

Estimated total: about 9 working days of agent time.
