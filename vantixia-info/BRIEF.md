# VANTIXIA TECHNOLOGIES: 3D Virtual Office Website (master brief, from the user)

Project folder: F:\GIT FOLDERS\vantixiatech. The `F:\GIT FOLDERS\cyberxield` repo is the live vantixia.in site and is READ-ONLY reference.

## 0. Mission
Static, scroll-driven 3D website for VANTIXIA TECHNOLOGIES, the software consultancy arm of Vantixia. One continuous journey through a tall virtual office tower shown as a cutaway (dollhouse) building. Scrolling moves the camera floor by floor. Each floor is one team with anonymous stylised figures working, and a content panel explaining what that team delivers for a client.
Host: GitHub Pages on `tech.vantixia.in`. 100% static. No server, DB, or runtime API.

## 1. Hard Rules (non-negotiable)
1. No fabricated proof: no invented client names, logos, testimonials, case studies, headcount, revenue, years in business, awards or statistics. Omit sections that need proof that does not exist.
2. No real identities except the founder. Only named human: **Rajnish Kumar, Founder**. Every other figure is an anonymous faceless stylised avatar with a role label only. No invented names, no photos, no stock people, no AI faces.
3. Honest framing: the tower is a *virtual studio*, a visual model of how work flows through our disciplines. Never state or imply N employees in a physical office. Use "disciplines", "practice", "how we work".
4. Founder facts come from `F:\GIT FOLDERS\cyberxield\about\index.html` and `F:\GIT FOLDERS\cyberxield\index.html` (read-only). Reuse founder wording, credentials and published CVE references exactly. Fallback: https://vantixia.in/about/. Add nothing not on that page.
5. Zero hallucinated dependencies. Every package exists on npm, is maintained, pinned in lockfile. Verify with `npm view <pkg> version` before adding. No CDN script tags.
6. No em dashes anywhere in copy, comments or commit messages. British spelling in prose. Title-case headings.
7. Do not modify, commit to, or push the cyberxield repo.
8. Do not push to GitHub or change DNS until the user says so at the final gate.

## 2. References (interaction patterns only, never copy assets/copy/layouts/branding)
- https://grincade.com/3d?3d : primary model. Numbered rooms 00 to 06 following one product from idea to players, "scroll to open the door" entry, loader with a line of copy, room label + short heading per stop, closing room with two CTAs.
- https://torquestudio.es/ : content architecture for a services studio: process steps, service types, FAQ, booking CTA, sticky anchor nav, skip-to-content link, loading percentage, bold editorial headlines on dark theme.
- https://www.cartier.com/en-fr/intothewild#/ : cinematic pacing, chapter transitions, camera easing, chapter handoffs, text staged over 3D.
Teardown to `docs/reference-teardown.md`: per site, how scroll maps to camera, how text enters/leaves, loader behaviour, mobile behaviour, reduced motion / WebGL off behaviour.

## 3. Tooling
feature-dev (code-explorer, code-architect, code-reviewer), ECC agents (planner, architect, code-reviewer, security-reviewer, build-error-resolver, e2e-runner), ui-ux-pro-max, frontend-design, impeccable (critique/audit/polish on DOM layer), Playwright. Missing tool: note once, fall back to general-purpose, continue. Never install a plugin without asking.

## 4. Tech Stack (decided)
Vite + React + TypeScript strict, static `dist/`. three, @react-three/fiber, @react-three/drei (R3F major matching React major, verify). gsap + ScrollTrigger scrubbed camera timeline, lenis smooth scroll synced to ScrollTrigger. `motion` (Framer Motion) for 2D overlay ONLY (panels, nav, buttons, loader), never camera or per-frame 3D. Tailwind CSS with tokens as CSS variables. zustand store (activeFloor, quality tier, scroll progress, reducedMotion). Fonts self-hosted via @fontsource. Vitest + Playwright. npm with committed lockfile. Optional desktop-high-tier only: @react-three/postprocessing light bloom.

## 5. Experience Design
### 5.1 Tower
Stylised low-poly cutaway tower, front wall removed, each floor an open diorama. Starts at street level and rises like riding the lift. One persistent `<Canvas>` fixed behind the page; DOM scrolls normally on top; scroll progress scrubs a single GSAP timeline that moves the camera. Per floor: arrive (rise and settle), dwell (slow push-in or lateral drift while panel readable), leave (rise through ceiling slab into next floor).

### 5.2 Floor plan (delivery lifecycle: idea enters lobby, leaves roof shipped, secured, operated)
| # | Floor | Function | Set dressing + idle animation |
|---|---|---|---|
| 00 | Lobby | Welcome, who we are in one line. "Scroll to take the lift." | Reception desk, logo wall, lift doors that open on first scroll |
| 01 | Product and Design Studio | Discovery, scoping, UX, prototypes | Whiteboard wall with moving sticky notes, design tables, a figure sketching |
| 02 | Development Floor | Web, mobile, backend, APIs, AI integrations | Rows of desks (instanced), monitors with scrolling abstract code, figures typing |
| 03 | QA Lab | Manual + automated testing, performance, regression | Device wall, test board tiles flip amber to green |
| 04 | Security Operations | Secure SDLC, code review, pentest before release | Darker floor, threat map table, red and cyan accents. Link to Vantixia Cybersecurity |
| 05 | DevOps and Cloud | CI/CD, IaC, observability, release | Server racks with blinking LEDs, pipeline conveyor carrying build cubes |
| 06 | People and Culture | Hiring, collaboration, engagement models | Lounge, plants, hiring board with role cards (roles only) |
| 07 | Founder's Office | Rajnish Kumar, Founder. Short note, credentials from source | Single desk, skyline window, certificate wall as abstract frames |
| 08 | Rooftop | Contact + CTA "Start a Project", plus FAQ | Open roof, antenna, skyline at dusk, sign with CTA |
Each panel: floor number, floor name, one sentence on what the team does for the client, 3 or 4 capability bullets, one small interactive touch tied to the scene (hover/tap hotspot reveals a detail). Under 70 words per panel.

### 5.3 Navigation
Lift panel: fixed vertical indicator on the right, floors 00 to 08, shows current floor, click/keyboard to jump (animated scroll, instant under reduced motion). Real `<nav>` with buttons/links and `aria-current`. Top bar: wordmark, "Start a Project" button, link back to vantixia.in. Loader: real asset progress, one line of copy, then "Scroll to take the lift". No sound in v1.

### 5.4 Avatars
Faceless, stylised primitives (capsule body, sphere head, no facial features). Varied heights, 3 or 4 muted clothing colours from palette. Procedural animation (typing bob, head turn, slow walk on a path) via useFrame + instancing. No skeletal rigs.

### 5.5 Assets
Tower, furniture, props built procedurally from primitives and instanced meshes. Any model: CC0 only (Kenney, Quaternius, Poly Pizza CC0), Draco/Meshopt GLB, record in `docs/asset-licences.md`.

## 6. Brand and Design System
Read tokens from `F:\GIT FOLDERS\cyberxield\css\` (read-only). Known parent: dark grid aesthetic, cyan #1baaf0, red #e62832, Oswald display, IBM Plex Mono technical labels. Proposal: near-black base + cyan primary, red reserved for Security floor, one warm neutral for People floor, subtle per-floor accent tint. Produce `docs/design-system.md`: palette with contrast ratios, type scale, spacing, radii, panel styles, motion tokens, per-floor accent map. Logo: text wordmark "VANTIXIA TECHNOLOGIES" in display face; if a logo file exists in `cyberxield\img\`, copy unmodified, never redraw.

## 7. Content
`src/content/site.ts` is the single typed source for all text (floors, capabilities, FAQ, founder block, meta). No strings hard-coded in components. Voice: direct, developer-first, confident, specific; no filler, no buzzword stacks. Positioning: software built by engineers and broken by security researchers before it ships; consultancy sits next to an offensive security practice. Services: web apps, mobile apps, APIs/backends, AI and LLM integration, cloud and DevOps, QA automation, secure code review and pre-release pentest. Engagement models (floor 06): fixed scope project, dedicated squad, security-first audit of an existing codebase. No prices. FAQ (floor 08): six buyer questions (process, timelines in general terms, IP ownership, stack, security, how to start). Contact: mirror how `cyberxield\contact\index.html` submits; if unclear use mailto and flag. No third-party form service without asking. Unverifiable items: `// TODO(rajnish):` and list them in final report.

## 8. Architecture
```
src/main.tsx, App.tsx
src/content/site.ts
src/store/useTower.ts
src/scroll/lenis.ts, timeline.ts
src/three/Experience.tsx, CameraRig.tsx, Tower.tsx, floors/Floor00Lobby.tsx..Floor08Rooftop.tsx, props/, avatars/Avatar.tsx, Crowd.tsx, quality.ts
src/ui/Loader.tsx, TopBar.tsx, LiftPanel.tsx, FloorPanel.tsx, Faq.tsx, Footer.tsx
src/fallback/StaticTower.tsx
public/CNAME (tech.vantixia.in), .nojekyll, robots.txt, sitemap.xml, .well-known/security.txt, posters/floor-00.webp..
scripts/capture-posters.ts
docs/
```
Rules: per-frame values in refs mutated in useFrame, never setState in render loop. Only active floor + 2 neighbours animate; others frozen; floors > 2 away hidden. InstancedMesh for anything repeated > 5 times. All content is semantic HTML (`<main>`, one `<h1>`, one `<section>` with `<h2>` per floor). Canvas decorative and aria-hidden.

## 9. Budgets
Performance (fail phase if missed): first load < 2.5 MB, JS < 450 KB gzip. Desktop 60 fps, mid Android >= 30 fps. Draw calls < 150, triangles < 300k in view. DPR cap 2 desktop / 1.5 mobile. No real-time shadows on low tier. Three tiers (high/medium/low) from device signals, adjusted by drei PerformanceMonitor. Lazy-load 3D after DOM shell paints. LCP < 2.5 s on DOM hero text. Pause render loop when tab hidden.
Fallback (required): reduced motion, no WebGL, or low tier failing frame rate: `StaticTower`, normal scrolling page, same sections, pre-captured floor posters, same content and CTAs.
Accessibility: WCAG 2.2 AA, full keyboard path, visible focus, skip link, 4.5:1 contrast on panels over 3D (scrim), nothing only in canvas, no scroll-jacking that blocks native scroll / keyboard / screen reader.
SEO: unique title + description, canonical https://tech.vantixia.in/, OG + Twitter cards using a floor poster, Organization + ProfessionalService JSON-LD with parentOrganization vantixia.in and founder Rajnish Kumar, sitemap, robots. Lighthouse SEO >= 95, A11y >= 95, Perf >= 80 desktop.
Security: strict CSP via meta: default-src 'self', no unsafe-eval, no inline scripts, worker-src 'self' blob: only if needed, frame-ancestors noted as unenforceable in meta and documented. No third-party requests on first load. No analytics. rel="noopener noreferrer" on external links, referrer policy meta. .well-known/security.txt mirroring parent. npm audit clean at high/critical, Dependabot config. No secrets or personal emails beyond the public contact address.

## 10. Deployment
Separate repo `vantixia-tech`. GitHub Pages via Actions `.github/workflows/deploy.yml` (configure-pages, upload-pages-artifact path dist, deploy-pages), on push to main, with build, typecheck, lint, tests before deploy. Vite base '/'. public/CNAME = tech.vantixia.in. DNS record: `CNAME tech <github-username>.github.io` (org per user's git commands is `vantixia`; confirm with user). Pages settings: custom domain, Enforce HTTPS. Parent-site link: proposed diff only at `docs/parent-site-link.diff`, never applied.

## 11. Definition of Done
- npm run build: dist/ with zero errors and zero type errors
- npm run preview: all nine floors, lift panel by mouse and keyboard, loader real progress
- Fallback verified with WebGL disabled and reduced motion
- Playwright E2E on Chromium, Firefox, WebKit at 1440, 768, 390 widths; screenshots of every floor at every width in docs/qa/
- Budgets measured with real numbers
- No console errors, no CSP violations, no third-party requests
- Hard-rules audit: grep built output for invented names, numbers, logos; report
- README: run, build, deploy, content editing, how to add a floor

## 12. Phases
P0 Recon, P1 Plan (Gate 1), P2 Design system + storyboard + copy (Gate 2), P3 Scaffold + scroll spine + grey boxes (Gate 3), P4 Fallback + tiers, P5 Floors (parallel agents, shared props owned by one agent, measure budgets every two floors), P6 UI polish + impeccable + posters, P7 Verification (E2E, Lighthouse, budgets, a11y, ECC security-reviewer, hard-rules audit; build-error-resolver for build failures), P8 Review (feature-dev code-reviewer) + final report: built, measured numbers, every TODO(rajnish), known limits, exact git and DNS steps. Gate 4: wait for go-ahead before any git push.
Git: conventional commits, one commit per phase minimum, branch main (local commits are fine; NO push). Push sequence the user wants later (after `gh auth switch` to the vantixia account):
```
git init; git add .; git commit -m "feat: initial 3D virtual office site for tech.vantixia.in"; git branch -M main
git remote add origin https://github.com/vantixia/vantixia-tech.git; git push -u origin main
```

## 13. If blocked
Missing plugin: note, fall back, continue. Reference site won't load: note, continue. Budget miss: cut visual detail first (postprocessing, prop count, avatar count), never cut fallback, accessibility or content. Unknown business fact: TODO(rajnish), ask at next gate.

## Extra instruction from the user (overnight run)
After everything is ready, validate the complete UI with ECC agents, do QA and fix the issues the agents raise. Work overnight. Use multiple agents without exhausting system memory.
