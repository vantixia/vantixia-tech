# Build Prompt: Scroll-Story Rebuild of tech.vantixia.in

Paste everything below the line into a fresh Claude Code session opened in `F:\GIT FOLDERS\vantixiatech`, after the owner has approved the design doc.

---

You are rebuilding tech.vantixia.in (Vantixia Technologies, the software arm of Vantixia Cybersecurity) from base, as a scroll-told premium studio site inspired by the scroll storytelling of https://xql.group/. The site today runs locally at http://127.0.0.1:8080 (static server) and `npm run serve` serves it on 5173.

## Read First, In This Order
1. `docs/superpowers/specs/2026-12-11-xql-rebuild-design.md`: the approved design. It is the contract; do not reopen its decisions.
2. `docs/superpowers/plans/2026-12-11-xql-rebuild-plan.md`: the phases and tasks. Follow them in order.
3. `vantixia-info/BRIEF.md` section 1 (hard rules), `docs/site-plan.md` sections 9 and 10 (brand motion and the 3D logo), `docs/design-system.md` ("3D Logo (Home Hero)").
4. `docs/reference/xql/xql-scroll-sheet.jpg` and `current-home-sheet.jpg`.
5. `F:\GIT FOLDERS\vantixia-design-lab\assets\moments\lib.js` and the `meta.json` of each moment named in the design doc section 8.

## Non-Negotiables
- No fabricated proof: no client logos, results, testimonials, reviews, headcount, prices. The only big numbers are: 7 published CVEs, 9 offensive security certifications, 10+ hall-of-fame recognitions (verbatim from vantixia.in).
- Only named person: Rajnish Kumar, Founder. Founder wording verbatim from vantixia.in.
- Brand name is "Vantixia Cybersecurity", never "Vantixia Security".
- Keep the interactive 3D V logo (OGL, `js/logo3d.js`, `js/logo-mesh.js`) with its tilt, drag with spring-back, scroll split, idle rotation, rest pose (4 degrees down, 9 degrees toward the headline) and every fallback. It is the only WebGL context on any page. No other 3D, no shader backgrounds.
- Static site, GitHub Pages, no CDN scripts, CSP `script-src 'self'`, no inline scripts. Every new package: `npm view <pkg> version license` first, pin it, vendor the file.
- Content readable with JavaScript off. `prefers-reduced-motion`: every moment shows its finished state, the logo is the 2D mark. No scroll-jacking: Lenis on fine-pointer desktops only, native scroll on touch.
- Animate transform and opacity only (plus the existing short stroke draws). No fade-in on every card or section, no parallax on text.
- No em dashes anywhere. British spelling. Title-case headings. No ALL-CAPS eyebrow labels; mono type only for real data (CVE IDs, sequence numbers, dates).
- Copy patterns from xql.group, never its code, copy, images or its glass-object look.
- Work on branch `feature/xql-rebuild`, created from `docs/xql-rebuild-plan` (not from main: the plan docs live there). Commit per task. Never push, never change DNS.

## Skills and Agents (Use Them, Do Not Skip)
- **superpowers**: `superpowers:executing-plans` to run the plan; `superpowers:test-driven-development` for JS modules (write the Playwright or unit check first); `superpowers:systematic-debugging` on any failure; `superpowers:verification-before-completion` before calling any task done; `superpowers:requesting-code-review` at the end of each phase.
- **feature-dev**: `feature-dev:code-explorer` before touching `logo3d.js`, `motion.js`, `contact.js` or the sync scripts; `feature-dev:code-architect` for the 3D docking design (Phase 4); `feature-dev:code-reviewer` after each phase.
- **ecc**: `ecc:motion-foundations`, `ecc:motion-patterns`, `ecc:frontend-patterns` while building; agents `ecc:architect`, `ecc:a11y-architect`, `ecc:e2e-runner`, `ecc:performance-optimizer`, `ecc:code-reviewer`, `ecc:typescript-reviewer`, `ecc:security-reviewer` in Phase 6.
- **typescript-lsp**: `jsconfig.json` with `checkJs` and `strict`; `// @ts-check` and JSDoc types on every new module; `npm run typecheck` must pass.
- **frontend-design**: type scale and the two-tone heading treatment; review every chapter against its "generic defaults" list.
- **impeccable**: design-system mode for tokens and `DESIGN.md`; craft mode per chapter; critique and audit in Phase 6; `impeccable:impeccable-motion-reviewer` for every moment and for the 3D docking frames.
- **ui-ux-pro-max**: `ui-ux-pro-max:design-system` to validate tokens and contrast on both ink and paper grounds; `ui-ux-pro-max:ui-ux-pro-max` for interaction states.
- **taste-skill**: `taste-skill:design-taste-frontend` checklist on every chapter; its `gate.mjs` in Phase 6. Kind: service with a technical subject. Waive with written reasons where the brief overrides it (3D logo, Title-case, extra Home moments) in `.taste-skill/waivers.json`.
- **21st-dev**: `21st-ui-explore` and `21st-registry` for pattern research only (sticky scroll lists, orbit diagrams, number tickers, marquees). Port ideas to vanilla JS. Never add React or Tailwind.
- **design-critic** agent: AI-generic pattern check after Phase 3 and Phase 5.

## Design-Lab Components to Reuse
From `F:\GIT FOLDERS\vantixia-design-lab\assets` (owner's own repo; read `icons-credits.json` before copying icons):
- `moments/lib.js`, `moments/moments.js` (motion core) into `js/moments/`.
- Moments: `word-highlight`, `marquee-row`, `pinned-chapters`, `counter-rolls`, `line-carries-colour`, `lines-rise`, `closing-lift`.
- `diagrams/diagram.js`, `diagram.css`, `presets.json` into `js/diagrams/`, relabelling every node for our services (presets such as hub-web, hub-stack, lanes-deploy, lanes-agent, tree-release). Load only on pages that use them.
- `icons/ui-*.svg` where a service needs an icon.
- Do not use `effects/`, `scenes/` or `js/mark-stage.js` (each adds WebGL or three.js).

## The Home Story (12 Chapters)
Ink and paper chapters, "Blueprint and Breach": paper = building (blueprint blue line work), ink = breaking (the mark red appears only here).
1 Hero (ink, 3D V, fact row) · 2 Statement (word-highlight) · 3 CVE marquee with pause · 4 Built, Then Broken (pinned; the 3D V docks in and changes per stage: Sketch wireframe, Build solid, Test scan, Attack red family splits, Release locks back) · 5 What We Build (paper; list left, sticky pulsing diagram right) · 6 The Difference (ink; orbit diagram of disciplines around Vantixia Cybersecurity research) · 7 Seven Stages (paper; line fills with scroll, Secure turns red) · 8 Proof (ink; counters and CVE cards) · 9 Three Ways to Work With Us (paper) · 10 Founder (ink; Newsreader pull quote) · 11 Questions and Insights (paper) · 12 Contact close (ink; giant type, founder card, existing EmailJS form).
Header takes the theme of the chapter beneath it; a desktop edge rail `<nav>` marks the current chapter.

## Budgets (Fail the Phase if Missed)
Lighthouse desktop 95+, mobile 90+; CLS 0; LCP under 2.5s on the hero headline; added JS (excluding the logo) under 30 KB gzip; one WebGL context; 60fps on a mid laptop; DPR cap 2; rendering paused off-screen and in hidden tabs.

## How to Work
- Show progress early: after Phase 1 and after Home chapters 1 to 4, take 1440 and 390 screenshots into `docs/qa/rebuild/` and continue.
- Check each chapter at 1440, 1024, 768, 390 and 320; reduced motion; JavaScript off.
- Run `npm run sync`, `npm run lint`, `npm run typecheck`, `npm run build` and `npm run e2e` before each phase commit.
- If a decision is not covered by the design doc and changes what the visitor sees, write it in `docs/open-questions.md` with your default and keep going.
- End with a report: what was built, every budget result, every waiver, every open question, and before/after screenshots. Local commits only.
