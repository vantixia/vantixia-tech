# Rebuild of tech.vantixia.in: Scroll-Story Design (xql.group Inspired)

Status: DRAFT, awaiting owner approval. Written 2026-12-11 while the owner was away; every decision below not stated by the owner is marked **(my call)** and can be changed in one line.
Owner's request: rebuild the whole site from base, take the feel of https://xql.group/ (especially its scroll animation), keep the interactive 3D logo, reuse components from `F:\GIT FOLDERS\vantixia-design-lab` where they fit, and plan with ecc, typescript-lsp, ui-ux-pro-max, feature-dev, frontend-design, impeccable, superpowers, taste-skill and 21st-dev.

Reference captures: `docs/reference/xql/xql-scroll-sheet.jpg` (15 frames down xql.group at 1440) and `docs/reference/xql/current-home-sheet.jpg` (our Home today).

---

## 1. Intent

The site works and is accurate, but it reads as a quiet document. The owner wants it to feel like a premium studio site: scroll is the storyteller, each chapter arrives with its own moment, and the 3D V is the one object people remember. The content, facts and hard rules stay; the presentation, layout system and motion layer are rebuilt.

Success looks like: a buyer scrolls the Home page once and remembers three things: we build software, offensive security researchers attack it before it ships, and the V mark. It must still load fast, work without JavaScript, and respect reduced motion.

## 2. What xql.group Actually Does (Teardown)

Measured on 2026-12-11 (headless Chromium, 1440x900):

| Pattern | How xql does it | Take it? |
|---|---|---|
| Chapters | Sections alternate `chapter--ink` (black) and `chapter--paper` (light) grounds; the header and edge rail flip theme with the chapter. | **Yes**, our core device (section 4). |
| Smooth scroll | Lenis (the only animation global on the page). No GSAP. | **Yes**, Lenis 1.3.30 (MIT), desktop only. |
| Hero | Large light-weight sans headline left, a glass 3D object right (WebGL canvas), one primary button, a stats row. | **Yes**, the 3D V is our object; stats become our real founder facts. |
| Statement | A long sentence whose words light from grey to white as you scroll. | **Yes**, design-lab `word-highlight`. |
| Logo marquee | Client logos. | **Changed**: we have no client logos (hard rule 1). A marquee of our real published CVE IDs instead. |
| Services | A priced list on the left, a sticky 3D object on the right. | **Yes, adapted**: no prices; the sticky visual is a pulsing line diagram per service (design-lab diagrams), not more WebGL. |
| Team | An orbit diagram: core in the middle, roles on rings. | **Yes, adapted**: disciplines, never headcount (hard rule 3). |
| Case studies | Big-number result cards. | **Changed**: no client results exist. Big numbers are only our verifiable facts (7 published CVEs, 9 certifications, 10+ hall-of-fame recognitions). |
| Quote | One huge pull quote. | **Changed**: our own line ("Engineers build it. Security researchers break it. Then it ships."), not a testimonial. |
| Reviews, industries with photos | Clutch reviews, stock-like photography. | **Dropped**: no testimonials, no stock people (hard rules 1 and 2). |
| Contact | Founder card plus form. | **Yes**: Rajnish Kumar, Founder is the one named person allowed. |
| Edge rail | Thin rail with dots at the page edge showing progress. | **Yes**, as a real `<nav>` of chapters. |

We copy patterns only, never xql's code, copy, images, layouts pixel for pixel, or its glass-object look (taste-skill "Never" list, frontend-design guidance).

## 3. Goals, Non-Goals, Anti-Goals

**Goals**
- Every page rebuilt on one new chapter system (ink and paper), one type scale, one motion layer.
- Home becomes a scroll story of 12 chapters with signature moments (section 6).
- The 3D V stays, and gains one new job: it docks into the "Built, Then Broken" chapter and breaks apart stage by stage.
- Reuse design-lab code instead of writing new motion code where a module already exists.

**Non-goals**
- No change to facts, founder wording, CVE list, legal pages' substance, contact flow (EmailJS), hosting (GitHub Pages), or domain.
- No new 3D objects. No whole-site 3D (rejected 2026-12-10; still binding).

**Anti-goals (a failure even if it works)**
- Looks like a clone of xql.group, or like a generic AI landing page (cream ground, acid accent, card soup, ALL-CAPS eyebrows).
- Any invented proof: client logos, results, testimonials, headcount.
- Scroll that fights the user: hijacked wheel, trapped touch scrolling, content hidden until an animation finishes.
- Lighthouse below 95 desktop / 90 mobile, or any CLS.

## 4. Visual Direction: "Blueprint and Breach" (my call)

The chapter alternation carries the brand story instead of being decoration:
- **Paper chapters = building.** A cool drafting-paper ground, blueprint-blue line work, fine construction lines. Services, process, engagements, FAQ.
- **Ink chapters = breaking.** Near-black, the mark's red appears only here (the attack moments), the 3D V lives here. Hero, Built Then Broken, the difference, proof, contact.

Tokens (starting point; impeccable/ui-ux-pro-max verify contrast):

| Token | Value | Use |
|---|---|---|
| `--ink` | `#07090d` | Ink chapter ground (true near-black, cool; current `#0c0d10` retired) |
| `--ink-raised` | `#10141c` | Panels on ink |
| `--paper` | `#e8ebf0` | Paper chapter ground (cool drafting paper, deliberately not warm cream) |
| `--paper-ink` | `#0d1220` | Text on paper |
| `--mark-blue` | `#0145c0` | Mark colour: strokes, fills, line work, buttons on paper |
| `--mark-red` | `#e60d1e` | Mark colour: attack moments on ink only |
| `--blue-text` / `--red-text` | lighter tints reaching 4.5:1 | Links and text accents |
| `--muted` | tuned per ground | The grey second sentence of two-tone headings |

> Superseded 2026-12-11: owner asked for vantixia.in text styling; see docs/reference/vantixia-in-typography.md

Type (my call, keeps the existing self-hosted files, no new font downloads):
- **Instrument Sans** becomes the display face, set large and light (weight 400 to 500), tight tracking, in two-tone headings: a white or ink first sentence, a muted second sentence. Each half is a full sentence (taste-skill `run-on` rule); never one accented word.
- **Newsreader** (serif) only for the founder line, pull quotes and long-form Insights articles.
- **IBM Plex Mono** only for real data: CVE IDs, stage numbers in true sequences, dates. Not as eyebrows above every heading (frontend-design tell).
- Title-case headings stay (brief hard rule 6). No em dashes. British spelling.

Structure rules: numbering only where content is a sequence (process stages, Built Then Broken). Cards only where content is a set of peers (engagement models, CVEs). Radius: sharp on ink, 6px soft on paper buttons and cards (my call).

## 5. Approaches Considered (Stack)

| Option | What it means | Trade-off |
|---|---|---|
| **A. Stay static vanilla, rebuild templates from base** (recommended, my call) | Same repo model (HTML pages, partials sync, one CSS, ES modules). New CSS system and page markup. Lenis vendored. Design-lab moments copied in (they are dependency-free vanilla ES modules). JSDoc plus `// @ts-check` and a `jsconfig.json` so typescript-lsp type-checks the JS. | Least risk, smallest JS, design-lab code drops in as is. Page markup is repeated per page (the partials script already handles header and footer). |
| B. Astro static site | Components and layouts, zero JS by default, static output for Pages. | Cleaner templating for 25 pages, but a full migration and a build step; design-lab moments still need wiring. Worth it only if the owner wants a CMS or many more pages soon. |
| C. Next.js static export (what xql uses) | React, Framer Motion, 21st-dev components plug in directly. | Heaviest JS, a second rewrite of a site already rebuilt once, and fights the no-CDN, `script-src 'self'` CSP set-up. |

GSAP: not needed. xql itself runs on Lenis plus its own code, and the design-lab `moments/lib.js` already has `scrub()` and `once()` helpers. GSAP 3.15.1 (Standard no-charge licence, verified on npm) is the fallback only if pinning math proves fragile.

21st-dev: its components are React/Tailwind. Use `21st-ui-explore` / `21st-registry` for pattern research (sticky scroll reveal, orbit, number tickers) and port the idea to vanilla; never install React.

## 6. Home Page: Chapter by Chapter

Each chapter is `main > section[data-chapter="ink|paper"]`, one or two screens tall at 1440x900 (taste-skill rule 3). Moments named in brackets come from design-lab.

| # | Chapter | Ground | Content (all existing, verified copy) | Motion |
|---|---|---|---|---|
| 1 | Hero | ink | H1 two-tone: "Software Built by Engineers. Broken by Security Researchers Before It Ships." Sub, two buttons (Start a Project, See How We Work), fact row: 7 published CVEs, 9 certifications, 10+ hall-of-fame recognitions. 3D V right. | Load entrance once (`data-enter`): headline lines rise, V line draw, slabs lift into 3D. Existing tilt, drag, idle. |
| 2 | Statement | ink | One paragraph: what we build and that Vantixia Cybersecurity attacks it before launch. | [word-highlight] words light grey to white with scroll. |
| 3 | Published CVEs strip | ink | Marquee of the 7 real CVE IDs, each linking to its GCVE record. | [marquee-row], pause button and pause on hover/focus (loop over 5s needs a pause). |
| 4 | Built, Then Broken | ink, pinned | Five stages: Sketch, Build, Test, Attack, Release. | [pinned-chapters] plus the **3D V docking**: the hero canvas follows the scroll into this chapter's figure. Sketch = wireframe edges, Build = solid blue slabs, Test = slabs scanned by a light line, Attack = the red family splits away, Release = parts lock back into the mark. Fallback: today's 2D SVG sequence. |
| 5 | What We Build | paper | The 8 services as a large list on the left; a sticky panel on the right. | Active row follows scroll (and hover); the sticky panel swaps a pulsing line diagram per service (design-lab `diagrams`: hub-web, hub-stack, lanes-deploy, lanes-agent, tree-release, and so on, relabelled). Rows do not fade in. |
| 6 | The Difference | ink | "We sit next to an offensive security practice": orbit diagram with Vantixia Cybersecurity research at the centre and the disciplines (Design, Build, QA, DevOps, Security review) on rings; three practices beneath (threat model at design time, review on every merge, pre-release pentest). | Orbit rings draw once on entry; pulses run along spokes (diagram loop 2.5 to 4s). |
| 7 | Seven Stages | paper | Discovery to Operate. | [line-carries-colour]: the timeline line fills blue as you scroll, the Secure stage turns red. |
| 8 | Proof | ink | Big numbers: 7 published CVEs, 9 certifications, 10+ hall-of-fame recognitions, then CVE flip cards (from the parent's real list, "Verify on GCVE"). | [counter-rolls] once on entry. |
| 9 | Three Ways to Work With Us | paper | Fixed Scope Project, Dedicated Squad, Security-First Audit. | Hover only (lift 2px). |
| 10 | Founder | ink | Pull quote in Newsreader (our own line), Rajnish Kumar, Founder, credentials sentence verbatim, link to full profile on vantixia.in. Photo only if vantixia.in already publishes one; otherwise the V monogram. | [lines-rise] on the quote. |
| 11 | Questions and Insights | paper | FAQ accordion (6 questions) and the 3 latest Insights. | Accordion only. |
| 12 | Contact close | ink | Giant type "Tell Us What You Are Building", founder card, existing EmailJS form, mailto, cal.com link. | [closing-lift]. |

Global chrome:
- **Header**: current structure, compacts after the hero, takes the theme of the chapter under it (an IntersectionObserver sets `data-theme` on `<html>`).
- **Edge rail** (desktop): a `<nav aria-label="Page chapters">` of small marks on the right edge, one per chapter, current one marked with `aria-current`; click scrolls to the chapter. Hidden under 64rem.
- **Reading progress**: the existing blue bar with red tip stays on articles.

## 7. Inner Pages (Same System, Fewer Moments)

Each inner page: an ink hero (title two-tone, one sentence, one button), then paper and ink chapters, one or two moments per page, never more.

| Page | Moments |
|---|---|
| Services overview | Sticky diagram list (same component as Home chapter 5) |
| Each of 8 service pages | Sticky diagram for the service; "How it gets broken before release" chapter on ink with the stage line |
| How We Work | [line-carries-colour] seven-stage line; [pinned-chapters] for stage detail |
| Engagements | Comparison table on paper; no moment beyond hover |
| About | [word-highlight] on the practice statement; CVE cards |
| FAQ | Accordion only |
| Contact | [closing-lift] heading; form |
| Insights index and articles | Reading progress bar; Newsreader body; no other motion |
| Legal pages, 404 | Static; 404 keeps the V trace |

## 8. Design-Lab Reuse Map

From `F:\GIT FOLDERS\vantixia-design-lab\assets` (the owner's own repo; check `icons-credits.json` and any vendor licence before copying):

| Design-lab asset | Use here | Notes |
|---|---|---|
| `moments/lib.js`, `moments/moments.js` | Motion core (`scrub`, `once`, `still`, reduced/phone gating) | Copy to `js/moments/`, keep file headers |
| `moments/word-highlight` | Home ch.2, About | Runs on phones |
| `moments/marquee-row` | Home ch.3 | Add pause control |
| `moments/pinned-chapters` | Home ch.4, How We Work | Host for the 3D docking |
| `moments/counter-rolls` | Home ch.8 | |
| `moments/line-carries-colour` | Home ch.7, How We Work | |
| `moments/lines-rise` | Headings on load, founder quote | |
| `moments/closing-lift` | Contact close | |
| `diagrams/diagram.js` + `presets.json` | Service sticky visuals, orbit | Relabel every node; 90 KB source, so load only on pages that use it and check its gzip size |
| `components/fx-stat` | Big-number cards | Optional; counter-rolls may be enough |
| `icons/ui-*.svg` | Service icons where needed | Check credits |
| `lab3d/dist/vantixia-mark.js` | Already baked into `js/logo-mesh.js` | No change |
| `effects/*`, `scenes/*` | **Not used**: one WebGL context is the logo; every shader effect would add a second | Revisit only if owner asks |
| `js/mark-stage.js` | Not used (three.js); we keep OGL | |

## 9. Constraints (Unchanged From the Brief and Plan)

- No fabricated proof; only named person Rajnish Kumar; founder facts verbatim from vantixia.in.
- Static, GitHub Pages, no CDN scripts, CSP `script-src 'self'`, every package verified with `npm view` and pinned.
- No em dashes, British spelling, Title-case headings.
- Content readable without JS; `prefers-reduced-motion` shows the finished state of every moment and the 2D logo; no scroll-jacking; transform and opacity only (plus the existing short stroke draws).
- Budgets: Lighthouse desktop 95+, mobile 90+, CLS 0, LCP under 2.5s on the hero text, added JS (excluding the existing logo) under 30 KB gzip, one WebGL context, DPR cap 2.
- Do not push or change DNS until the owner says so.

## 10. Left to the Builder

Exact breakpoints, easing curves, the diagram preset per service, ink/paper assignment of FAQ vs Insights, and how the 3D docking hands the canvas between the hero and chapter 4 (one canvas moved with `position: fixed` and a scroll-mapped transform is the suggested route).

## 11. Decisions I Made While the Owner Was Away (Please Check)

1. Stack stays static vanilla (option A), no GSAP.
2. "Blueprint and Breach" chapter meaning; cool paper `#e8ebf0`, not warm cream.
3. Instrument Sans becomes the display face; Newsreader demoted to quotes and articles. (Superseded 2026-12-11: type follows vantixia.in; see section 4.)
4. Proof chapter uses only founder facts and CVEs; no results section.
5. The 3D V docks into Built, Then Broken (new); no other WebGL anywhere.
6. Lenis on desktop pointer devices only; native scroll on touch.
7. Mono labels above headings removed site-wide.
