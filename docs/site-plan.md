# Vantixia Technologies: Site Plan

Domain: `tech.vantixia.in`. Sister site to `vantixia.in` (Vantixia Cybersecurity).
Status: DRAFT for approval. No code is written until this plan is approved.

Sources of truth for facts: `vantixia-info/parent-brand-notes.md` (verbatim parent facts), `vantixia-info/site.ts` (reusable copy drafts), `vantixia-info/BRIEF.md` (hard rules).

---

## 1. How It Is Built (Mirrors vantixia.in)

| Decision | Choice | Why |
|---|---|---|
| Stack | Plain HTML5, one shared CSS file, small vanilla JS. No framework, no bundler. | Same model as vantixia.in: the repo root is the web root, nothing to build, nothing to break. |
| Pages | One folder per page with `index.html` (clean URLs like `/services/web-apps/`). | Matches the parent's URL style. |
| Shared header and footer | Kept in `partials/header.html` and `partials/footer.html`, stamped into every page by `scripts/sync-partials.mjs` (Node, zero dependencies) between `<!-- header:start -->` / `<!-- header:end -->` markers. The output is committed plain HTML. | The parent repeats them by hand on every page, which drifts. This keeps the no-build hosting model but removes the drift. |
| Fonts | Self-hosted `.woff2` in `/fonts/` with `font-display: swap`. | No Google Fonts requests, strict CSP. |
| Motion | CSS transitions plus a small IntersectionObserver reveal script. Everything off under `prefers-reduced-motion`. | Light, accessible, no motion library needed. |
| Hosting | GitHub Pages from branch `main`, root folder, repo `vantixia/vantixia-tech`, `CNAME` = `tech.vantixia.in`, `.nojekyll`. | Same as the parent. |
| DNS | `CNAME  tech  vantixia.github.io` at the registrar, then "Enforce HTTPS" in Pages settings. | Confirm the GitHub org name before publishing. |
| Contact | All three, as on the parent: an EmailJS form, `mailto:info@vantixia.in`, and the cal.com scoping-call link. | Decided. EmailJS SDK is self-hosted (see 4.8) so no CDN script is loaded. |

### Shared Files

```
/                     index.html, 404.html, CNAME, .nojekyll, robots.txt, sitemap.xml
/css/site.css         all styles, design tokens as CSS variables
/js/site.js           nav toggle, reveal-on-scroll, FAQ accordion, year in footer
/fonts/               self-hosted woff2
/img/                 brand mark (copied unmodified from the parent), OG images, icons (SVG)
/partials/            header.html, footer.html (source for the sync script)
/scripts/             sync-partials.mjs, update-sitemap-lastmod.mjs, check-site.mjs (link + rule checker)
/.well-known/         security.txt
```

---

## 2. Design Direction (Different From vantixia.in)

The parent site is dark, neon cyan and red, a "cyber" look that suits offensive security. The technology arm should feel like the same family but a different discipline: building, not breaking.

**Decided: "Dark Editorial".** Dark like the parent, but quiet and print-like instead of neon and "cyber".

- **Base:** warm near-black (around `#0d0c0b`, not the parent's blue-black `#04070e`) with warm ivory text (around `#ece7dd`) and a muted stone grey for secondary text. Slightly lifted panels for cards, separated by fine hairline rules rather than glowing borders.
- **Accent:** one restrained accent. The parent's cyan appears only in small doses (links, focus rings, the "Vantixia Cybersecurity" link-out) as the family thread. No red, no gradients, no glow, no grid background, no cut corners: those belong to the parent.
- **Type:** large high-contrast serif for display headlines (magazine feel), a clean sans for body, IBM Plex Mono for small labels such as `01 / Discovery` (shared with the parent). Final faces picked in the design step, all self-hosted and checked for licence.
- **Layout:** editorial grid with generous margins, asymmetric columns, large section numbers, pull-quotes, and long-form reading width (65 to 75 characters) on articles.
- **Imagery:** no stock photos, no people, no AI faces. Fine-line SVG diagrams (architecture sketches, delivery timelines) drawn in ivory on dark.
- **Motion:** slow, subtle fades and rule-line draws on scroll. Nothing flashy; all off under reduced motion.
- **Signature element:** an "index" style service list: large numbered serif entries with a hairline rule, expanding into detail on the service pages, like a magazine contents page.

---

## 3. Sitemap

| # | Page | URL |
|---|---|---|
| 1 | Home | `/` |
| 2 | Services overview | `/services/` |
| 3 to 10 | Eight service pages | `/services/<slug>/` |
| 11 | How We Work | `/process/` |
| 12 | Engagement Models | `/engagements/` |
| 13 | About | `/about/` |
| 14 | FAQ | `/faq/` |
| 15 | Contact | `/contact/` |
| 16 | Insights (blog) plus 3 articles | `/insights/`, `/insights/<slug>/` |
| 17 to 19 | Privacy, Terms, Security Policy | `/privacy/`, `/terms/`, `/security-policy/` |
| 20 | Not Found | `/404.html` |

Header nav: Services, How We Work, Engagements, Insights, About, FAQ, a "Vantixia Cybersecurity" link out to vantixia.in, and a "Start a Project" button.
Footer: services list, company links, contact (email, cal.com, socials from the parent), legal links, "A Vantixia company" line linking to vantixia.in.

---

## 4. Page-by-Page Plan

### 4.1 Home `/`

Goal: in ten seconds, a visitor knows what we build, why security is the differentiator, and how to start.

1. **Hero:** headline "Software built by engineers and broken by security researchers before it ships." Sub-line on web, mobile, APIs, AI and cloud delivery. Two buttons: Start a Project, See How We Work. Blueprint diagram of a product moving from sketch to release.
2. **What we build:** eight service cards (build sheet style) linking to service pages.
3. **The difference:** "We sit next to an offensive security practice." Three points: threat model at design time, security review on every merge, pre-release pentest by researchers from Vantixia Cybersecurity. Link to vantixia.in.
4. **How we work (preview):** the seven-step delivery line from Discovery to Operate, linking to `/process/`.
5. **Engagement models (preview):** three cards, linking to `/engagements/`.
6. **Founder strip:** Rajnish Kumar, Founder and Lead Security Consultant, with the verbatim credential line (nine certifications, seven published CVEs, 10+ hall-of-fame recognitions; parent updated 2026-12-10) and a link to the CVE write-ups on vantixia.in.
7. **FAQ teaser:** three top questions, linking to `/faq/`.
8. **CTA band:** "Tell us what you are building." Email and Book a Call.

Deliberately absent: client logos, testimonials, case studies, project counts. None exist yet, and the hard rules forbid inventing them.

### 4.2 Services Overview `/services/`

Intro line, then the eight services as large build-sheet cards: one-line outcome, typical deliverables, and a "security built in" note per service. A closing block explains that any service can start with a security-first audit.

### 4.3 to 4.10 Service Pages `/services/<slug>/`

| Slug | Service |
|---|---|
| `product-discovery` | Product Discovery and UX Design |
| `web-apps` | Web Application Development |
| `mobile-apps` | Mobile App Development |
| `apis-backends` | APIs and Backend Systems |
| `ai-llm-integration` | AI and LLM Integration |
| `cloud-devops` | Cloud and DevOps |
| `qa-automation` | QA and Test Automation |
| `secure-code-review` | Secure Code Review and Pre-release Pentest |

Shared template for every service page:
1. Hero: name, one-line outcome, primary CTA.
2. What you get: four to six concrete deliverables.
3. How it runs: a short step list specific to the service.
4. Security built in: what the security practice checks for this kind of work (for example, prompt injection and data leakage tests for AI integration).
5. Stack: technologies we use. Marked `TODO(rajnish)` until you confirm preferred stacks.
6. Related services (two or three links).
7. FAQ (three service-specific questions).
8. CTA band.

### 4.4 How We Work `/process/`

The seven stages as a vertical blueprint timeline: Discovery, Design, Build, Test, Secure, Release, Operate. Each stage lists what happens, what you receive, and how you review it. Ends with communication rhythm (written scope, regular demos, shared repository) and a CTA.

### 4.5 Engagement Models `/engagements/`

Three models, no prices:
- **Fixed Scope Project:** defined outcome, written scope, milestone-based.
- **Dedicated Squad:** an ongoing team for a roadmap, flexible priorities.
- **Security-First Audit:** a review of an existing codebase before new work or a release, delivered as a written report.

A comparison table (best for, how scope works, how you are billed in general terms, what you own), then a short "How to choose" section and a CTA.

### 4.6 About `/about/`

1. The story: Vantixia Technologies is the engineering practice of Vantixia, built next to its offensive security practice.
2. Founder block, verbatim from the parent: name, title, bio, the seven CVEs with links to vantixia.in write-ups, and the certification count only. No other people.
3. Principles: four or five engineering principles we work by.
4. Relationship to Vantixia Cybersecurity: what each side does and how they work together.
5. Location and time zones (verbatim parent line).

### 4.7 FAQ `/faq/`

Accessible accordion (native `<details>`), grouped:
- **Process:** how a project starts, what a scoping call covers.
- **Timelines:** general ranges by project type, no promises.
- **Ownership:** IP and code ownership (`TODO(rajnish)` until you confirm terms).
- **Stack:** what we build with.
- **Security:** what is included in every engagement.
- **Working together:** time zones, communication, NDAs.

Includes `FAQPage` JSON-LD for search results.

### 4.8 Contact `/contact/`

Three ways to reach us, side by side:
1. **Project form (EmailJS):** fields for name, email, company (optional), what you are building, project type (one of the eight services), timeline, existing code (yes/no), and notes. Sent with `emailjs.send()` using the same pattern as the parent: name, email, and a `message` that folds every other field into a "SCOPING" block, with a `source: tech.vantixia.in` line so enquiries are distinguishable in the shared inbox. Hidden honeypot field, client-side validation, clear success and error states, and a mailto fallback if sending fails.
2. **Email:** `info@vantixia.in`.
3. **Book a Scoping Call:** cal.com link.

Plus a "what to send us" checklist, response-time line (`TODO(rajnish)`: confirm one business day applies), location line, socials.

EmailJS setup:
- The `@emailjs/browser` SDK is copied into `/js/vendor/` (pinned version, verified on npm) instead of the parent's jsDelivr CDN tag, so `script-src 'self'` holds. The CSP adds only `connect-src https://api.emailjs.com`. The form page is the only page that loads it.
- `TODO(rajnish)`: reuse the parent's EmailJS service, template and public key (enquiries land in the same inbox), or create a separate template for tech enquiries. Also consider enabling EmailJS domain allow-listing for `tech.vantixia.in`.

### 4.9 Insights `/insights/`

Listing page plus an editorial article template (long-form reading width, table of contents, code blocks styled, "related services" box, author: Rajnish Kumar). Launch with three genuine, original technical articles:
1. **Threat Modelling a New Web App Before the First Commit:** a practical walkthrough developers can use.
2. **Shipping LLM Features Safely:** the prompt injection, data leakage and cost-abuse tests to run before release.
3. **What a Pre-release Security Review Actually Checks:** the checklist we run between "feature complete" and "live".

No invented statistics or client stories in articles; claims are technical and verifiable. RSS `feed.xml` and `Article` JSON-LD included. `TODO(rajnish)`: approve topics and byline.

### 4.10 Legal Pages

Own pages: Privacy, Terms and Security Policy, adapted from the parent's pages for this site (domain, contact, EmailJS data handling on the contact form, no analytics or cookies). `TODO(rajnish)`: confirm the legal entity name and review the adapted wording before launch; legal text should be checked by you, not just by me.

### 4.11 404 Page

On-brand "page not found" with links back to Home, Services and Contact.

---

## 5. Quality, SEO and Security (Every Page)

- **SEO:** unique title and meta description, canonical URL, Open Graph and Twitter cards, `Organization` and `ProfessionalService` JSON-LD with `parentOrganization` vantixia.in and `founder` Rajnish Kumar, `Service` JSON-LD on service pages, sitemap, robots.
- **Accessibility:** WCAG 2.2 AA target, skip link, one `h1` per page, visible focus, 4.5:1 contrast, keyboard-only navigation tested, reduced motion respected.
- **Performance:** no frameworks, under 150 KB per page excluding fonts, SVG instead of raster images where possible, Lighthouse 95+ on all four scores.
- **Security:** CSP meta tag (`default-src 'self'`, no inline scripts; the contact page alone adds `connect-src https://api.emailjs.com`), referrer policy, `rel="noopener noreferrer"` on external links, no third-party scripts or fonts, no analytics, `security.txt`.
- **Content rules:** no invented clients, numbers, testimonials or people; only Rajnish Kumar is named; British spelling; no em dashes; title-case headings. `scripts/check-site.mjs` greps for violations and broken links before each commit.
- **Testing:** Playwright pass over every page at 1440, 768 and 390 widths (screenshots, console errors, broken links, keyboard nav), then ECC agent review (code, accessibility, security, SEO).

---

## 6. Decisions

Decided:
1. **Design direction:** Dark Editorial.
2. **Insights at launch:** three original technical articles.
3. **Contact method:** EmailJS form plus email plus cal.com, same as the parent.
4. **Legal pages:** own adapted pages.

Still open (`TODO(rajnish)`, can be answered during the build):
- Preferred tech stacks to list on service pages.
- IP and code ownership terms for the FAQ.
- Legal entity name for the legal pages and JSON-LD.
- Whether "we reply within one business day" applies.
- Reuse the parent's EmailJS template, or a separate one.
- GitHub org name for hosting (assumed `vantixia`).

---

## 7a. Plugins, Skills and Agents Per Step

| Step | Builds with | Reviews with |
|---|---|---|
| Orchestration (whole build) | `superpowers:dispatching-parallel-agents` (max 2 agents at once, RAM), `superpowers:subagent-driven-development` | `superpowers:verification-before-completion` before any step is marked done |
| 1. Design system and shell | `frontend-design:frontend-design`, `ecc:frontend-design-direction`, `ui-ux-pro-max:design-system` (tokens only, brand overrides it) | `design-critic` agent (AI-generic patterns), `ecc:a11y-architect` (contrast, focus, landmarks) |
| 2. Home page | `frontend-design`, `taste-skill:design-taste-frontend` | `impeccable:impeccable` critique and polish pass, `impeccable:impeccable-finish-reviewer` agent, `design:design-critique` |
| 3. Services and service pages | `frontend-design`, `ecc:make-interfaces-feel-better` | `design-critic` |
| 4. Process, Engagements, About, FAQ, Contact | `frontend-design`; contact form JS reviewed by `pr-review-toolkit:silent-failure-hunter` (error paths, mailto fallback) | `ecc:typescript-reviewer` (vanilla JS), `ecc:security-reviewer` (EmailJS, CSP, honeypot) |
| 5. Insights and legal | `design:ux-copy` for headings and microcopy | `ecc:seo-specialist` (Article JSON-LD, feed, meta) |
| UI upgrade pass (all pages) | `impeccable:impeccable` (audit, typography, spacing, motion, polish) | `impeccable:impeccable-motion-reviewer` (reveal motion and reduced motion), `impeccable:impeccable-finish-reviewer` |
| 6. QA | `ecc:e2e-runner` (Playwright, 3 widths, keyboard nav, console, links), `ecc:browser-qa` | Lighthouse via chrome-devtools MCP or `npx lighthouse`; `ecc:performance-optimizer` |
| 7. Code and security review | | `feature-dev:code-reviewer`, `ecc:code-reviewer`, `ecc:security-reviewer`, `ecc:a11y-architect`, `ecc:seo-specialist`; fixes applied, then re-verified |
| 8. Handover | `ecc:doc-updater` (README: run, edit content, add a page, deploy) | `superpowers:verification-before-completion`, `ecc:commit-reviewer` (commit message) |

Missing or failing tools are noted once and replaced by the general-purpose agent with the same brief.

## 7. Build Order (After Approval)

1. Design system: tokens, type, components, one static style sheet, reviewed in the browser.
2. Shared shell: header, footer, sync script, base layout, 404.
3. Home page, reviewed before the rest.
4. Services overview plus the eight service pages.
5. How We Work, Engagements, About, FAQ, Contact.
6. Legal pages, Insights with three articles, SEO files.
7. QA: Playwright sweep, Lighthouse, ECC agent reviews, fixes.
8. Local preview for your sign-off, then git commit. Push and DNS only on your go-ahead.

---

## 9. Brand and Motion Upgrade (Requested 2026-12-11)

Goal: make the site feel unmistakably Vantixia (the V mark) and add purposeful scroll-driven motion, without losing the editorial quality, performance or accessibility already verified.

### 9.1 Theme From the Mark
- Sample the exact blue and red from `img/vantixia-mark.png`. They replace cyan as the brand accents: blue for links, focus and primary actions; red for "attack / security" moments and highlights. A blue-to-red gradient (the mark's own direction) is used sparingly: progress bar, key rules, the hero mark.
- Text colours must still reach 4.5:1. Use lighter tints of the blue and red for text; the pure logo colours are for marks, strokes and fills only.
- Base stays dark editorial; the near-black may be shifted slightly cooler so the blue sits naturally. Typography unchanged.
- Motif: the V's slanted parallel strokes. Used for section dividers, the hero backdrop, list markers, the 404 page and the CTA band. Never as decoration on every element.
- The logo file is used unmodified. Animated versions are drawn as SVG strokes that trace the mark's geometry; the mark itself is never redrawn as a different logo.

### 9.2 Motion
- Vanilla JS (`js/motion.js`) plus CSS scroll-driven animations (`animation-timeline: view()` / `scroll()`) where supported, IntersectionObserver fallback elsewhere. No libraries, no inline scripts; CSP unchanged.
- Signature moments: hero V stroke draw on load (about 0.9s); reading progress bar (blue, with a red tip at the end of the read); Home "Built, Then Broken" pinned sequence stepping Sketch, Build, Test, Attack, Release as the user scrolls; process timeline line draws with scroll; heading mask-wipe reveals; staggered service index rows; subtle parallax on the diagonal strokes.
- Rules: transform and opacity only, no layout thrash, no scroll-jacking (native scroll always works), content readable without JS, everything off under `prefers-reduced-motion`. Lighthouse must stay 95+; CLS 0.
- The single allowed exception to transform and opacity: the short `stroke-dashoffset` load draws of the V trace (Home hero, 404); the Built, Then Broken figure steps with opacity and transform only. They last 0.7s and repaint a few hairlines in a small SVG. No other paint or layout property animates.
- Tools: `frontend-design`, `impeccable`, `ecc:motion-foundations` / `ecc:motion-patterns` to build; `impeccable:impeccable-motion-reviewer`, `design-critic`, Playwright suite and Lighthouse to verify.

## 10. Interactive 3D Logo in the Home Hero (Approved 2026-12-11; steps 1 to 3 built)

Scope: only the Home hero figure (right column, where the V trace draws today). Not a 3D site; the rest stays as built. The earlier rejection was of a whole-site 3D tower, not of a single focal object.

### 10.1 What the Visitor Sees
- The four V pieces (three blue strokes, one red) as solid extruded slabs with real depth, lit so the bevelled edges catch light. Colours are the mark's own blue #0145c0 and red #e60d1e, never altered.
- Load: the existing 2D line draw plays (about 0.9s), then the slabs rise out of the drawing into 3D. The 2D drawing doubles as the poster, so there is never an empty box.
- Pointer: the logo tilts gently toward the cursor (max about 15 degrees) and eases back when the pointer leaves.
- Drag: grab and spin with inertia; it springs back to the front-facing pose so the mark is always read correctly at rest.
- Scroll: as the hero leaves the viewport, the red stroke separates from the blue strokes slightly ("Built, Then Broken") and rejoins on scroll back.
- Idle: a very slow breathing rotation (a few degrees), paused when off-screen or the tab is hidden.

### 10.2 Approach (Recommended)
- Geometry baked at build time: the four polygons already exist as straight-line SVG paths in `index.html`. A script (`scripts/build-logo-mesh.mjs`) extrudes them with a small bevel and writes a compact geometry file (`js/logo-mesh.js`, a few KB). No runtime triangulation.
- Renderer: OGL 1.0.11 (Unlicense, verified on npm), vendored as unbundled ES modules under `js/vendor/ogl/`, only the files used. Roughly 25 to 35 KB gzip in total, versus about 170 KB for three.js. Alternative if we want zero dependencies: hand-written WebGL2 (more code to maintain, same visual).
- Loading: `js/logo3d.js` is a module imported only after the page is idle and only when the hero is visible; nothing blocks the headline (the LCP element). CSP stays `script-src 'self'`.

### 10.3 Fallbacks and Guardrails
- `prefers-reduced-motion`: static 2D mark, no 3D load at all.
- No WebGL, low memory (`navigator.deviceMemory` < 4), Save-Data, or a WebGL context loss: keep the 2D SVG.
- Phones under 48rem: full 3D with horizontal drag only (see 10.5), so vertical scrolling is never captured.
- Canvas is decorative (`aria-hidden`); the existing accessible label stays on the SVG. Content works without JS.
- Rendering pauses when off-screen or the tab is hidden; device pixel ratio capped at 2.
- Budgets: Lighthouse desktop 95+, mobile 90+, CLS 0, the added JS within 40 KB gzip, 60fps on a mid laptop.

### 10.4 Build Steps
1. Mesh script and geometry, plus a still-render check against the PNG mark for shape accuracy.
2. `logo3d.js`: scene, lights, materials, the 2D-to-3D handover, tilt, drag with inertia, scroll separation, idle.
3. Fallback gating and pause logic.
4. QA: motion reviewer with frame captures, Playwright in 3 browsers (WebGL on and off, reduced motion), Lighthouse desktop and mobile, then a local commit.

### 10.5 Owner Decisions (2026-12-11)
- Renderer: OGL (vendored, no CDN).
- Phones: full 3D with drag. To keep scrolling safe, the canvas uses `touch-action: pan-y`: horizontal swipes spin the logo around its vertical axis, vertical swipes always scroll the page. Static 2D still applies under reduced motion, Save-Data, low memory or no WebGL.
- Desktop interactions: all four (tilt toward cursor, drag to spin with spring-back, scroll split, slow idle rotation).
- Geometry source (changed during the build): instead of extruding the 2D paths, `scripts/build-logo-mesh.mjs` bakes the owner's procedural model from the design lab (`lab3d/dist/vantixia-mark.js`: six facets, roof-ridge tilt, chamfers, per facet colour ramps) with three.js in Node (devDependency only). OGL stays the renderer; the red family (outer and inner strips) is what separates on scroll. Details: `docs/design-system.md`, "3D Logo (Home Hero)".
- 2026-12-11, after reviewing docs/qa/logo3d/choices.png: rest pose stays angled (4 degrees down, 9 degrees toward the headline) and the scroll split stays subtle. Both are option A; the stronger split was judged too dramatic.

## 11. Scroll-Story Rebuild (Approved 2026-12-11; Built 2026-12-11 to 2026-12-18)

Contract: `docs/superpowers/specs/2026-12-11-xql-rebuild-design.md` (the design doc). Task list: `docs/superpowers/plans/2026-12-11-xql-rebuild-plan.md`. Records per phase: `docs/qa/rebuild/phase2.md` to `phase6.md`; owner summary: `docs/qa/rebuild/handoff.md`. Branch `feature/xql-rebuild`, local commits only, nothing pushed.

This section supersedes the motion parts of sections 1, 2 and 9 and the 3D loading in section 10. Hosting, DNS, contact, content rules and the page list (section 3) are unchanged; every page keeps the same words and JSON-LD (checked by `scripts/qa-text-diff.mjs`).

### 11.1 What Changed

- **Stack:** still static HTML, one CSS file and vanilla ES modules with no bundler (the design doc's option A). Added: Lenis 1.3.30 (vendored, desktop mouse wheel only), the design-lab moments copied into `js/moments/`, and a TypeScript 7 type check of the new modules (`npm run typecheck`, `jsconfig.json`). CSP is still `script-src 'self'`.
- **Chapters:** every page is a run of full-bleed `section[data-chapter]` bands. Paper chapters are building (cool drafting paper, blueprint blue); ink chapters are breaking (near-black, the only place the mark's red appears). The header takes the ground of the chapter under it and compacts after the hero; pages with four or more chapters get an edge rail of chapter marks from 64rem.
- **Type:** follows vantixia.in by owner decision (Chakra Petch, IBM Plex Sans, IBM Plex Mono, Orbitron for the wordmark), superseding the design doc's Instrument Sans and Newsreader proposal.
- **Home:** twelve chapters (hero, statement, CVE strip, Built Then Broken, What We Build, The Difference, Seven Stages, Proof, Engagements, Founder, Questions and Insights, close). Three moments: `word-highlight`, `marquee-row`, `counter-rolls`. Service and orbit diagrams are hand-drawn SVG (`js/site/diagrams.js`), not the lab's `diagram.js`.
- **3D mark:** starts 3 s after load at the next idle moment, then docks (one canvas, one WebGL context) into the pinned Built, Then Broken figure and is driven through five stages (sketch, build, test, attack, release). Docking runs on the pinned layout only; phones and short windows keep the mark in the hero.
- **Inner pages:** the same chapter system. About carries `word-highlight`, How We Work the filling `data-timeline`, the Services overview and the eight service pages a sticky diagram; other pages carry no moment.

### 11.2 Departures From the Design Doc

Each is recorded with its reason and default in `docs/open-questions.md` (questions 19 to 42): three moments on Home instead of seven (25), no form in the Home close (26), canvas hand-over instead of a travelling canvas (29), inner h1s kept as single phrases (34), and the taste-skill gate left failing because it rejects the approved design (37).

### 11.3 Budgets Met

Lighthouse 13.8.0, three runs on ten pages: desktop median 100 on every page, mobile medians 97 to 100, CLS 0 everywhere, LCP 0.4 s desktop and 1.5 to 2.1 s mobile. Added JavaScript on Home (gzip, desktop with a mouse, excluding the logo): 29,597 bytes of the 30,000 budget.
