# Parent Brand Notes: vantixia.in (cyberxield repo)

Phase 0 recon. Source repo `F:\GIT FOLDERS\cyberxield` was read only; nothing in it was changed. All quotes are copied from the files named. Line numbers are from the files as read on 2026-11-27.

Primary sources:
- `cyberxield\css\cyber.css` (2404 lines, the only stylesheet; cache key `?v=r45`)
- `cyberxield\index.html`, `cyberxield\about\index.html`, `cyberxield\contact\index.html`
- `cyberxield\js\cyber.js` (canvas background, contact form), `cyberxield\js\motion.js`

> **Important correction to the brief (section 6).** The brief lists the parent palette as cyan `#1baaf0`, red `#e62832` and Oswald display. None of those values appear anywhere in the live site (CSS, HTML or JS). They occur only in `cyberxield\Claude outputs\VANTIXIA_TECH_BUILD_PROMPT.md`. The live tokens are cyan `#39d0ff`, red `#ff3b57`, display face Chakra Petch, logo face Orbitron. Use the live values below.

---

## 1. Design Tokens

### 1.1 Root custom properties (`css/cyber.css` lines 7 to 29, verbatim)

```css
:root {
  --void: #04070e;
  --panel: #0a1120;
  --panel-2: #0d1628;
  --line: rgba(102, 140, 255, 0.16);
  --line-soft: rgba(102, 140, 255, 0.08);
  --red: #ff3b57;
  --red-dim: rgba(255, 59, 87, 0.12);
  --red-glow: rgba(255, 59, 87, 0.35);
  --cyan: #39d0ff;
  --cyan-dim: rgba(57, 208, 255, 0.12);
  --cyan-glow: rgba(57, 208, 255, 0.35);
  --blue: #4f7cff;
  --text: #dbe6ff;
  --muted: #8294b8;
  --grad: linear-gradient(90deg, var(--red), var(--cyan));
  --font-display: 'Chakra Petch', sans-serif;
  --font-body: 'IBM Plex Sans', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;
  --font-logo: 'Orbitron', sans-serif;
  --cut: 16px;
  --head-h: 76px;
}
```

Stylesheet header comment (lines 1 to 5): "VANTIXIA - Cybernetic HUD design system / Dark-first. Dual accents: red (offense) / cyan (defense). / Fonts: Chakra Petch (display) · IBM Plex Sans (body) · IBM Plex Mono (data)".

### 1.2 Colour inventory with roles

| Value | Role (where used) |
|---|---|
| `#04070e` (`--void`) | Page background, scrollbar track |
| `#0a1120` (`--panel`) | Panel background, skip link, `select option` background |
| `#0d1628` (`--panel-2`) | Secondary panel |
| `#ff3b57` (`--red`) | Offence accent: eyebrow `//:` marker, `.req` asterisk, red card tags, selection background, FAQ open icon, gradient start |
| `#d91e3c` | Second stop of `.btn-red` gradient: `linear-gradient(135deg, #ff3b57, #d91e3c)` |
| `#39d0ff` (`--cyan`) | Defence accent: links, focus outline, cyan tags, cred numbers, form focus border, gradient end |
| `#7be0ff` | Link hover (`a:hover`) |
| `#9ae7ff` | `.btn-cyan:hover` text |
| `#4f7cff` (`--blue`) | Defined, secondary blue |
| `#dbe6ff` (`--text`) | Body text |
| `#eef3ff` | Headings h1 to h5, brand wordmark, option text |
| `#fff` | Button text on red, hover text, CVE titles |
| `#8294b8` (`--muted`) | Secondary text, labels, eyebrow, nav links at rest, card corners |
| `#a9c4ff` | Terminal body text |
| `#2ee6a8` | Terminal "ok" lines and third traffic-light dot |
| `#ffb02e` | Terminal "warn" lines and second traffic-light dot |
| `#22304f` / `#2f4370` | Scrollbar thumb / thumb hover |
| `rgba(102, 140, 255, 0.16)` (`--line`) | Default 1px borders |
| `rgba(102, 140, 255, 0.08)` (`--line-soft`) | Soft dividers, scrolled header border, footer top border |
| `rgba(90, 130, 255, 0.035)` | Body grid lines |
| `rgba(126, 158, 255, 0.05)` | Giant background section numbers (`.sec-num`) |
| `rgba(19, 30, 56, 0.55)` to `rgba(9, 15, 30, 0.75)` | HUD card vertical gradient |
| `rgba(8, 13, 26, 0.6 to 0.9)` | Panel fills (founder block 0.6, stat panel 0.75, CTA band 0.8) |
| `rgba(6, 11, 22, 0.8)` | Form field background |
| `rgba(5, 9, 18, 0.82)` | Scrolled header background (with blur) |
| `rgba(4, 7, 14, 0.9)` | Footer background |

Canvas background (`js/cyber.js` lines 56 to 63) tints particles by x position, interpolating from red `(255, 59, 87)` at the left edge to cyan `(57, 208, 255)` at the right edge.

### 1.3 Fonts and loading

Loaded from Google Fonts on every page (e.g. `index.html` lines 31 to 33):

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Orbitron:wght@700&display=swap" rel="stylesheet">
```

| Family | Weights loaded | Use |
|---|---|---|
| Chakra Petch | 500, 600, 700 | Headings, buttons, nav, numbers, FAQ summaries |
| IBM Plex Sans | 400, 500, 600 | Body |
| IBM Plex Mono | 400, 500 | Eyebrows, tags, labels, form labels, technical text |
| Orbitron | 700 | Wordmark "VANTIXIA" only (`.brand`) |

New site note: the brief requires self-hosting via @fontsource, so the Google Fonts link must not be copied. All four families exist as @fontsource packages (verify versions at install time).

### 1.4 Type scale (verbatim from CSS)

- `body`: `font-size: 1rem; line-height: 1.7;` antialiased.
- `h1, h2, h3, h4, h5`: `font-family: var(--font-display); line-height: 1.15; margin: 0 0 0.6em; color: #eef3ff; text-wrap: balance;`
- `h1 { font-size: clamp(2.2rem, 5.5vw, 4.2rem); font-weight: 700; letter-spacing: 0.01em; }`
- `.hero h1 { font-size: clamp(1.9rem, 3.5vw, 3rem); line-height: 1.1; text-transform: uppercase; }`
- `h2 { font-size: clamp(1.7rem, 3.4vw, 2.6rem); font-weight: 600; }`
- `h3 { font-size: 1.25rem; font-weight: 600; }`
- `h4 { font-size: 1.05rem; font-weight: 600; }`
- `.hero .sub`: `font-size: 1.08rem; max-width: 54ch; color: var(--muted)`
- `.eyebrow`: mono, `font-size: 0.74rem; letter-spacing: 0.22em; text-transform: uppercase; color: var(--muted)`; `b` inside is red, weight 500; followed by a 1px gradient rule `linear-gradient(90deg, var(--line), transparent)` up to 220px. Pattern in markup: `<p class="eyebrow"><b>//: 01</b> FOUNDER</p>`.
- `.btn`: display font, `font-weight: 600; font-size: 0.92rem; letter-spacing: 0.08em; text-transform: uppercase;`
- Nav link: display, `0.88rem`, weight 500, `letter-spacing: 0.12em`, uppercase, muted, gradient underline on hover.
- `.brand` wordmark: Orbitron 700, `font-size: 1.12rem; letter-spacing: 0.15em; color: #eef3ff`.
- HUD card `.tag`: mono `0.66rem`, `letter-spacing: 0.24em`, uppercase.
- `.cred-num`: display 700, `clamp(1.6rem, 2.6vw, 2.2rem)`, cyan. `.cred-lbl`: `0.82rem`, muted.
- `.sec-num` (giant faint section numerals): display 700, `clamp(80px, 9vw, 130px)`, `rgba(126, 158, 255, 0.05)`, hidden under 640px.
- Form labels: mono `0.7rem`, `letter-spacing: 0.2em`, uppercase, muted.
- `.tz-note`: `0.82rem`, `line-height: 1.55`, muted.

### 1.5 Spacing and layout

- `.wrap { width: min(1180px, 92vw); margin-inline: auto; }`
- Header inner: `width: min(1320px, 94vw)`; header height `--head-h: 76px`, shrinks to `62px` when `.scrolled`.
- `section { position: relative; padding: clamp(44px, 5vw, 76px) 0; }`
- `.section-head { max-width: 720px; margin-bottom: clamp(36px, 5vw, 56px); }`
- Buttons: `padding: 14px 30px` (nav button `10px 22px`).
- HUD card: `padding: 30px 28px`.
- CTA band: `padding: clamp(44px, 6vw, 76px) clamp(28px, 6vw, 84px)`.
- Form grid gap `18px 22px`; fields `padding: 14px 16px`.

### 1.6 Radii and the "cut corner" shape

The site avoids rounded corners; panels use a chamfered clip-path instead.

- `--cut: 16px`. HUD card, stat panel, form-done: `clip-path: polygon(0 0, calc(100% - var(--cut)) 0, 100% var(--cut), 100% 100%, var(--cut) 100%, 0 calc(100% - var(--cut)));` (top-right and bottom-left cut).
- Buttons: `clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px);` (top-left and bottom-right cut, 12px).
- CTA band: same as cards with 26px cut. FAQ item: 12px cut. Form fields: 10px cut. Nav toggle: 8px cut.
- Actual `border-radius` values used: `2px` (focus outline), `4px` (credibility strip), `5px` (scrollbar), `13px` (one pill), `50%` (avatars, dots, orbs).
- Corner brackets on cards: `.corner` 14px squares, 1px border, `opacity: 0.5`, top-left and bottom-right at 6px inset, turning red or cyan at full opacity on hover.

### 1.7 Borders

- Default: `1px solid var(--line)`.
- Founder block: `border: 1px solid var(--line); border-left: 2px solid var(--cyan);`
- Credibility strip: 1px `--line` border plus 46px by 2px accent bars on the top edge, red at left, cyan at right.
- FAQ open: `border-color: rgba(57, 208, 255, 0.45)`.

### 1.8 Dark grid background (exact CSS, `css/cyber.css` lines 43 to 56)

```css
body {
  margin: 0;
  background-color: var(--void);
  background-image:
    linear-gradient(rgba(90, 130, 255, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(90, 130, 255, 0.035) 1px, transparent 1px);
  background-size: 44px 44px;
  color: var(--text);
  font-family: var(--font-body);
  font-size: 1rem;
  line-height: 1.7;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}
```

On top of this sits a fixed full-screen `<canvas id="net-bg" aria-hidden="true">` (`z-index: -1`, `pointer-events: none`) running a particle "flowfield" in `js/cyber.js` (DPR capped at 2; cursor and click ripples disturb particles).

Blurred colour orbs (`css/cyber.css` lines 1201 to 1213):

```css
.orb { position: absolute; width: 420px; height: 420px; border-radius: 50%; filter: blur(90px); opacity: 0.22; pointer-events: none; z-index: -1; will-change: transform; }
.orb.red { background: radial-gradient(circle, var(--red), transparent 65%); }
.orb.cyan { background: radial-gradient(circle, var(--cyan), transparent 65%); }
```

CTA band background:

```css
background:
  radial-gradient(600px 220px at 12% 0%, rgba(255, 59, 87, 0.14), transparent 60%),
  radial-gradient(600px 220px at 88% 100%, rgba(57, 208, 255, 0.14), transparent 60%),
  rgba(8, 13, 26, 0.8);
```

### 1.9 Shadows and glows

- Scroll progress bar: 2px high, `background: var(--grad); box-shadow: 0 0 12px var(--cyan-glow);`
- `.btn-red:hover { box-shadow: 0 6px 28px var(--red-glow); }`
- `.btn-cyan:hover { background: rgba(57, 208, 255, 0.14); box-shadow: 0 6px 24px rgba(57, 208, 255, 0.2); }`
- `.hud-card.red:hover { border-color: rgba(255, 59, 87, 0.55); box-shadow: 0 14px 40px rgba(255, 59, 87, 0.12); }` (cyan variant uses `57, 208, 255`).
- Terminal: `box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(57, 208, 255, 0.04);`
- Brand hover: `filter: drop-shadow(0 0 10px rgba(57, 208, 255, 0.3));`
- Form focus: `box-shadow: 0 0 0 1px rgba(57, 208, 255, 0.35);`
- Founder photo ring: `box-shadow: 0 0 0 4px rgba(57, 208, 255, 0.07);`
- Scrolled header: `backdrop-filter: blur(14px)`.
- Glitch headline: `::before` red and `::after` cyan copies of `data-text`, offset by 2 to 3px via `steps(1)` keyframes on a 3.2s loop.

### 1.10 Transitions and motion

- Buttons: `transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease, color 0.2s ease;` hover `translateY(-2px)`.
- Cards: `transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;` hover `translateY(-5px)`.
- Header: `background-color 0.3s ease, border-color 0.3s ease, height 0.3s ease, top 0.6s ease`.
- Nav underline: `transform 0.25s ease` (scaleX 0 to 1 from left).
- Reveal on scroll: `[data-reveal] { opacity: 0; transform: translateY(28px); transition: opacity 0.7s ease, transform 0.7s ease; transition-delay: var(--d, 0s); }` with `left` (`translateX(-44px)`), `right` (`translateX(44px)`), `zoom` (`scale(0.9)`) variants; stagger via inline `--d:.08s` steps.
- Flip cards: `transform 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) 0.08s`.
- One long ease: `transform 1.8s cubic-bezier(0.22, 1, 0.36, 1) 0.3s`.
- `@media (prefers-reduced-motion: reduce)` blocks (lines 2150, 2313, 2364) replace flips with opacity fades and disable transforms; JS reads `matchMedia("(prefers-reduced-motion: reduce)")`.
- Motion libraries on the parent: GSAP 3.12.5 + ScrollTrigger + Lenis 1.1.14 from CDNs (the new site must install from npm instead; the brief bans CDN scripts).
- Focus: `:focus-visible { outline: 2px solid var(--cyan); outline-offset: 3px; border-radius: 2px; }`
- Selection: `::selection { background: var(--red); color: #fff; }`

---

## 2. Founder Block (Verbatim)

All text below is copied exactly from the HTML (tags stripped, entities decoded: `&nbsp;` shown as a space, `&amp;` as `&`). Non-breaking hyphens in the source (`‑`) are kept where they appear.

> **Changed on vantixia.in on 2026-12-10:** the founder's published CVE count went from three to seven. Lines below are updated to the parent's current wording (checked 2026-12-11). Earlier wording, now superseded: "has published three CVEs", "Three published CVEs", "three published CVEs and 10+ hall-of-fame recognitions".
>
> Parent inconsistency noted on 2026-12-11: the `index.html` credibility strip (lines 118 to 121) still shows "3" / "Published CVEs credited to our founder". The new site does not use that strip, so it follows the updated sentences.

### 2.1 `about/index.html`

- **Page H1** (line 85): "Who tests your system"
- **Intro** (line 86): "Vantixia is a founder-led offensive security firm based in Delhi, India. Every engagement is scoped, tested and reviewed personally by founder Rajnish Kumar."
- **Eyebrow** (line 94): "//: 01 FOUNDER"
- **Name and title** (line 95): "Rajnish Kumar, Founder and Lead Security Consultant"
- **Photo alt** (line 98): "Rajnish Kumar, founder of Vantixia" (file `/img/founder-rajnish.webp`; the brief bans photos on the new site, so do not reuse)
- **Bio paragraph** (lines 100 to 104):
  > Rajnish is an offensive security specialist focused on AI and LLM systems, with deep experience in web application and API security. He has spent 4+ years in offensive security and delivered 200+ security engagements in prior roles. He holds 9 offensive security certifications, has published seven CVEs, and has been recognised in 10+ vendor halls of fame.
- **Founder links** (lines 106 to 107):
  - "View LinkedIn profile": https://www.linkedin.com/in/rajnish-kumar-eh/
  - "Personal research site": https://iehdreamer.in/
- **Stat panel** (lines 112 to 129), header "SYS://VANTIXIA/FOUNDER":
  - "4+" / "Years in offensive security"
  - "9" / "Offensive security certifications"
  - "7" / "Published CVEs" (linked to https://db.gcve.eu/credits/dreamer1eh)
  - "10+" / "Hall-of-fame recognitions"
- **Recognition section** (lines 139 to 143): heading "10+ hall‑of‑fame recognitions"; text: "Earned by Rajnish Kumar personally, for vulnerabilities he reported responsibly to technology companies, government bodies and research institutions."
  - The list itself is injected by `js/cyber.js` from `data/hall-of-fame.json`, entries with `"confirmed": true` only (13 entries): Microsoft; Nvidia; Adobe; Adidas; Visma; Hitachi Vantara; JPMorgan Chase & Co.; US Department of Health and Human Services; EMBL-EBI; Government of Poland (note: "Letter of Appreciation"); Government of India; Government of the Philippines; University of Cologne. (VMware and JetBrains are present with `"confirmed": false` and are NOT shown.) Caution: these are vulnerability-disclosure recognitions, not clients; if used at all on the new site they must be framed exactly that way.
- **Research and proof** (lines 153 to 160): eyebrow "//: 03 RESEARCH & PROOF", heading "Work you can check", rail heading "Seven published CVEs" (line 160), link "Verify on GCVE": https://db.gcve.eu/credits/dreamer1eh
- **Other proof cards** (lines 234 to 251):
  - "TRYHACKME" / "Top 1% on TryHackMe" / "Ranked in the top 1% of TryHackMe players, as dreamereh." / "View the profile": https://tryhackme.com/p/dreamereh
  - "VIDEO" / "Proof‑of‑concept videos" / "Recorded PoCs that show how findings are reproduced, step by step." / "Watch on YouTube": https://www.youtube.com/@VANTIXIASEC
  - "RESEARCH" / "Research write-ups" / "Original findings from our own testing work on GenAI and agentic systems." / "Browse research": /research/
- **JSON-LD Person** (lines 490 to 521): `"name": "Rajnish Kumar"`, `"jobTitle": "Founder and Lead Security Consultant"`, `"description": "Offensive security specialist focused on AI and LLM systems, with deep experience in web application and API security. Founder of Vantixia."`, `"sameAs": ["https://www.linkedin.com/in/rajnish-kumar-eh/", "https://iehdreamer.in/", "https://tryhackme.com/p/dreamereh"]`, `"knowsAbout": ["AI red teaming", "LLM penetration testing", "Prompt injection", "Web application security", "API security"]`, address Delhi, IN, `"@id": "https://vantixia.in/about/#rajnish-kumar"`.

### 2.2 `index.html`

- **Credibility strip** (lines 118 to 135):
  - "3" / "Published CVEs credited to our founder" (linked to https://db.gcve.eu/credits/dreamer1eh)
  - "4+" / "Years our founder has spent in offensive security"
  - "10+" / "Hall-of-fame recognitions earned by our founder"
  - "9" / "Offensive security certifications held by our founder"
- **Dossier** (lines 442 to 462): eyebrow "//: 02 DOSSIER", heading "Founder‑led. Hands‑on. Accountable."
  > **Founder-led offensive security.** Vantixia is led by Rajnish Kumar, an offensive security specialist focused on AI and LLM systems. Every engagement is scoped, tested and reviewed personally by Rajnish, so you work directly with the person breaking your system, not an account manager.

  > We test what modern products actually ship: AI assistants, RAG pipelines, tool-using agents and the APIs behind them, and we deliver findings your engineers can reproduce and your auditors can accept.

  Founder aside (lines 455 to 456):
  > **Rajnish Kumar, Founder and Lead Security Consultant.** Nine offensive security certifications, seven published CVEs and 10+ hall-of-fame recognitions.

  (Line 536 as of 2026-12-10. The CVE rail heading on this page, line 327, is also "Seven published CVEs".)

  Links: "View profile" https://www.linkedin.com/in/rajnish-kumar-eh/ ; "Website" https://iehdreamer.in/ ; button "Who tests your system" to /about/.
- **JSON-LD Organization founder** (near end of file): `"name": "Rajnish Kumar"`, `"url": "https://vantixia.in/about/"`, `"sameAs": ["https://www.linkedin.com/in/rajnish-kumar-eh/", "https://iehdreamer.in/"]`.

### 2.3 Certifications

The site states a count only: "9 offensive security certifications" (about) and "Nine offensive security certifications" (index). **No certification names appear on any public page.** (Names appear only in `internal/vantixia-content-audit.html`, which is not published content.) The new site must state the count only, or carry `// TODO(rajnish): list certification names?`.

### 2.4 Published CVEs (7, updated 2026-12-10), identical on `about/index.html` and `index.html` (CVE rail)

| # | Product (kicker) | CVE ID | Class (front) | Chips | Detail (back, verbatim) | Write-up link text and URL |
|---|---|---|---|---|---|---|
| 1 | Budibase | CVE-2026-100682 | Arbitrary file write to RCE | Fixed in 3.45.0 · CWE-22 | "A symlink-following ZIP extraction in the PWA icon upload let a BUILDER-role user write files as root and reach remote code execution." | "Read the Budibase write-up": https://vantixia.in/research/cve-2026-100682-budibase-arbitrary-file-write-rce/ |
| 2 | Froxlor | CVE-2026-109962 | Missing authorisation in the API | Fixed in 2.3.14 · CWE-285 | "MySQL server and cronjob API reads checked only for an admin-type account, so resellers could read admin-only server configuration." | "Read the Froxlor write-up": https://vantixia.in/research/cve-2026-109962-froxlor-reseller-missing-authorization/ |
| 3 | Craft CMS | CVE-2026-124428 | Arbitrary SVG file read | Fixed in 5.11.2 · CWE-22 | "The app/icon-svg action resolved aliases and absolute paths, so any control panel user could read SVG-content files from anywhere on the server." | "Read the Craft CMS write-up": https://vantixia.in/research/cve-2026-124428-craft-cms-icon-svg-arbitrary-file-read/ |
| 4 | ToolJet | CVE-2026-137522 | Unauthenticated draft query execution | Fixed 3.21.96-LTS · CWE-863 | "QueryAuthGuard trusted the app's public flag without scoping to the released version, so draft queries ran pre-authentication against connected datasources." | "Read the ToolJet write-up": https://vantixia.in/research/cve-2026-137522-tooljet-unauthenticated-draft-query-execution/ |
| 5 | Budibase | CVE-2026-137961 | Filesystem oracle and directory deletion | Fixed in 3.51.0 · CWE-22 | "The workspace create handler trusted body.file.path, giving CREATOR users a filesystem oracle and copy-then-delete of directories holding db.txt." | "Read the Budibase write-up": https://vantixia.in/research/cve-2026-137961-budibase-filesystem-oracle-directory-deletion/ |
| 6 | ToolJet | CVE-2026-137963 | Hard-coded JWT and encryption key | Fixed 3.21.96-LTS · CWE-798 | "The Helm chart's values.yaml used one public constant as the JWT secret and the AES master key, letting anyone forge sessions and decrypt datasource credentials." | "Read the ToolJet write-up": https://vantixia.in/research/cve-2026-137963-tooljet-helm-hardcoded-jwt-encryption-keys/ |
| 7 | ToolJet | CVE-2026-137964 | Release workflow command injection | Fixed 3.21.96-LTS · CWE-94 | "The release workflow expanded the pull request title inside a shell step, so a merged PR title ran commands with a cross-repository GITHUB_TOKEN." | "Read the ToolJet write-up": https://vantixia.in/research/cve-2026-137964-tooljet-release-workflow-command-injection/ |

Research page H1 titles (text after "CVE-ID: "), used verbatim as the CVE list labels on the new site:

| CVE ID | Research page H1 title |
|---|---|
| CVE-2026-100682 | How a PWA Icon ZIP Turns a Budibase Builder into Root |
| CVE-2026-109962 | When a Froxlor Reseller Can Read the Admin's Server Config |
| CVE-2026-124428 | How a Craft CMS Icon Endpoint Reads Files Off the Server |
| CVE-2026-137522 | Running ToolJet's Unpublished Queries Without Logging In |
| CVE-2026-137961 | How a Budibase Workspace Import Probes, Copies and Deletes Server Paths |
| CVE-2026-137963 | The Public Key That Signed Every ToolJet Helm Session |
| CVE-2026-137964 | How a Pull Request Title Became Shell in ToolJet's Release Pipeline |

Verification link used on both pages: "Verify on GCVE" https://db.gcve.eu/credits/dreamer1eh (site paths are relative in source; absolute URLs above prefix `https://vantixia.in`).

---

## 3. Company Facts Present on the Site

| Fact | Exact text | Source |
|---|---|---|
| Brand name | "Vantixia" (wordmark rendered "VANTIXIA") | all pages, `.wordmark` |
| Legal / enterprise name | "VANTIXIA CYBERSECURITY" (entity card); "Vantixia Cybersecurity" (JSON-LD `legalName`, terms page) | `about/index.html` line 368; `index.html` JSON-LD; `terms/index.html` line 94 |
| MSME registration | "UDYAM-DL-11-0175882"; "Micro Enterprise (Services)" | `about/index.html` lines 370 to 372 |
| Registration line | "Registered as an MSME with the Government of India (Udyam) and GST registered. Exports of services are invoiced under LUT." | `about/index.html` line 362 |
| Footer registration line | "MSME registered (Udyam) · GST registered" | footer, all pages |
| Footer tagline | "Adversarial testing for GenAI, agentic pipelines and the infrastructure powering them. We prove what scanners miss." | footer, all pages |
| Home hero eyebrow | "//: VANTIXIA ▸ OFFENSIVE AI SECURITY" | `index.html` line 81 |
| Home hero H1 | "You shipped an AI feature. We find out what an attacker can talk it into." | `index.html` lines 83 to 84 |
| Home hero sub | "Vantixia red teams GenAI, RAG and agentic systems – prompt injection, tool abuse, retrieval poisoning and agent privilege escalation – and delivers a report your auditors, your enterprise customers and your regulators will accept. We also test the web apps, APIs and mobile apps around it." (note: source uses en dashes; do not copy that punctuation into new copy) | `index.html` lines 86 to 89 |
| Meta description (home) | "AI and LLM penetration testing and red teaming for chatbots, RAG pipelines and AI agents, plus web, API and mobile pentesting. Founder-led, from Delhi, India." | `index.html` line 8 |
| Org description (JSON-LD) | "Founder-led AI security testing. Vantixia red teams LLM chatbots, RAG pipelines and AI agents, and tests the web apps, APIs and mobile apps around them." | `index.html` JSON-LD |
| Mission | "Make rigorous, real-world offensive testing accessible to startups and growing companies shipping AI, not only the largest enterprises." | `about/index.html` line 385 |
| Where clients are | "We work remotely with clients in the US, UK, EU, Australia, the Middle East and India." | `about/index.html` line 375 |
| Timezone note | "Based in Delhi, India (IST, UTC+5:30). Overlaps Gulf business hours, AEST mornings and European mornings." | home, about, contact |
| Response time | "We reply within one business day." | `contact/index.html` lines 132, 185 |
| Address | "Delhi, India" (map link https://maps.app.goo.gl/Fr34EhDzWp6BSTnC6); JSON-LD `addressLocality: "Delhi", addressCountry: "IN"`. No street address. | footer, contact |
| Email | `info@vantixia.in` (**public contact address**, used in footer, contact page, JSON-LD and security.txt). No other addresses found on public pages. | all pages |
| Phone | None published. No `tel:` links. WhatsApp link only: https://wa.me/message/5FCTHDC4VX2RO1 | `contact/index.html` line 155 |
| Booking | https://cal.com/vantixia/scoping-call-vantixia ("Book a call", "Book a scoping call", "Book a 20-minute scoping call", "Reserve a meeting", "Book a meeting") | header nav and CTAs |
| Social (company) | LinkedIn https://linkedin.com/company/vantixiasec ; X https://x.com/vantixiasec ; YouTube https://www.youtube.com/@VANTIXIASEC | footer, JSON-LD `sameAs` |
| Copyright line | "© 2026 VANTIXIA // ALL RIGHTS RESERVED" (year set by JS) | footer |

Services list (home "Capabilities", `index.html` lines 197 to 299, card titles verbatim):
1. "GenAI, Agentic AI & LLM Red Teaming" (featured; "1 to 4 weeks // three free retests // fixed quote after a 20-minute scoping call")
2. "Web Application & API Penetration Testing"
3. "Network & IT Infrastructure VAPT"
4. "Mobile App Penetration Testing"
5. "Social Engineering Assessments"
6. "Secure Source Code Review"
7. "Cloud Configuration Audits"
8. "Corporate Security Training"

JSON-LD `serviceType` uses: "GenAI, Agentic AI and LLM Red Teaming", "Web Application Penetration Testing", "Network and IT Infrastructure VAPT", "Mobile Application Penetration Testing", "Cloud Configuration Audit", "Secure Source Code Review", "Social Engineering Assessment", "Corporate Security Training". Footer "Capabilities" also links Continuous AI Assurance, EU AI Act testing and ISO/IEC 42001 testing.

Relevant to the Security floor (04) link: secure code review lives at https://vantixia.in/services/secure-code-review/ and web/API pentest at https://vantixia.in/services/web-app-pentest/.

---

## 4. Contact Method

`contact/index.html` form (lines 188 to 281):

- `<form id="contact-form" class="form-hud form-scope" novalidate>`: **no `action`, no `method`**. Submission is handled entirely by JavaScript.
- Third-party service: **EmailJS** browser SDK, loaded from CDN (line 427):
  `<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js" integrity="sha384-SALc35EccAf6RzGw4iNsyj7kTPr33K7RoGzYu+7heZhT8s0GZouafRiCg1qy44AS" crossorigin="anonymous"></script>`
- Keys (`js/cyber.js` lines 465 to 473): `EMAILJS_SERVICE = "service_l9i8ffz"`, `EMAILJS_TEMPLATE_CONTACT = "template_plsjo1t"`, `EMAILJS_TEMPLATE_SUBSCRIBE = "template_8pgkbkc"`, `emailjs.init({ publicKey: "Abmv_rFKaV1wgG-zJ", blockHeadless: true, limitRate: { throttle: 10000 } })`. The source comment says the public key "is meant to be public" and that domain locking is a paid feature not in use.
- Call: `emailjs.send(EMAILJS_SERVICE, EMAILJS_TEMPLATE_CONTACT, { name, email, message })`. The template only has `{{name}}`, `{{email}}`, `{{message}}`; all other fields are folded into `message` as a "--- SCOPING ---" block plus a "--- NOTES ---" block.
- Fields: hidden honeypot `website` (in an off-screen `.hp-field`; if filled, fake success, nothing sent); `name` (required); `email` "Work email" (required); `company`; `role`; `target` select (AI system / Web app & API / Network & infrastructure / Mobile / Not sure); `aitype`; `tools`; `deadline`; `eu`; `budget`; `message` textarea.
- States: status line `role="status" aria-live="polite"` with "> transmitting encrypted payload ...", failure text "> transmission failed. email us directly: info@vantixia.in"; on success the form is swapped for a "TRANSMISSION RECEIVED" / "Thank you. Your request is in." panel.
- Other channels on the page: cal.com booking, WhatsApp link, `mailto:info@vantixia.in`, map link.

**What the new site should mirror.** Mirroring the form exactly means adding EmailJS, which is a third-party runtime request and a CDN script. That conflicts with brief section 9 ("No third-party requests on first load", "default-src 'self'", "No CDN script tags") and section 7 ("No third-party form service without asking"). Recommendation for v1: a plain `mailto:info@vantixia.in` primary CTA ("Start a Project", optionally with a prefilled subject) plus the cal.com booking link as a normal outbound link, and the WhatsApp link only if wanted. Flag for Rajnish: `// TODO(rajnish): use EmailJS like vantixia.in/contact (needs connect-src https://api.emailjs.com in CSP and the npm package @emailjs/browser, loaded only on submit), or keep mailto?` If EmailJS is approved, install `@emailjs/browser` from npm (no CDN), load it lazily on submit so first load stays third-party free, reuse the same public service ID and contact template, and keep the honeypot.

---

## 5. Logo and Image Assets (not copied)

| Path | Format, size | What it is | Use on new site? |
|---|---|---|---|
| `cyberxield\img\vantixia-mark.png` | PNG 157x120, 21.9 KB, transparent | Current Vantixia "V" mark, blue to red gradient. Used in JSON-LD `logo` | **Yes: copy unmodified**, beside a text wordmark |
| `cyberxield\img\vantixia-mark.webp` | WEBP 157x120, 8.7 KB | Same mark, used in the header and footer (`<img class="brand-mark" ... width="157" height="120">`, CSS `height: 34px`) | **Yes: copy unmodified** (preferred format) |
| `cyberxield\img\favicon.ico` | ICO, 4 images from 16x16, 12.3 KB | Current favicon (`<link rel="icon" href="/img/favicon.ico">`) | Yes, if it shows the V mark (verify visually before copying) |
| `cyberxield\img\apple-touch-icon.png` | PNG 180x180, 26 KB | Current touch icon | Yes, after visual check |
| `cyberxield\img\logo.png` | PNG 180x180 | **Legacy CyberXield "CX" logo** with "UNBREAKABLE SHIELD, UNMATCHED SECURITY" | No |
| `cyberxield\img\logo_big.png` | PNG 609x625 | Legacy CyberXield logo | No |
| `cyberxield\img\CyberXield_crop.png` | PNG 686x374 | Legacy CyberXield | No |
| `cyberxield\img\faviconcx.ico`, `faviconcx2.ico` | ICO, 3 images | Legacy CyberXield favicons | No |
| `cyberxield\img\founder-rajnish.webp` / `.png` | 160x160 | Founder photo | No (brief bans photos) |

There is no wordmark image file. The parent wordmark is live text "VANTIXIA" in Orbitron 700, `letter-spacing: 0.15em`, `#eef3ff`, next to the V mark. For the new site: V mark image (unmodified) plus text "VANTIXIA TECHNOLOGIES".

No 1200x630 OG image exists; the home page has a commented-out `og:image` TODO for `/img/og-vantixia.jpg`.

---

## 6. security.txt, robots, sitemap, Meta

### 6.1 `cyberxield\.well-known\security.txt` (verbatim)

```
Contact: mailto:info@vantixia.in
Expires: 2027-10-19T00:00:00.000Z
Preferred-Languages: en
Canonical: https://vantixia.in/.well-known/security.txt
Policy: https://vantixia.in/security-policy/
```

For tech.vantixia.in: same Contact, Expires, Preferred-Languages and Policy; Canonical should become `https://tech.vantixia.in/.well-known/security.txt`.

### 6.2 `robots.txt` (verbatim)

```
# Vantixia - https://vantixia.in
# The methodology and framework mappings are deliberately open and crawlable.

User-agent: *
Allow: /

Sitemap: https://vantixia.in/sitemap.xml
```

### 6.3 Sitemap

`sitemap.xml` is a standard `<urlset>` with `<loc>`, `<lastmod>` (e.g. `2026-11-13`) and `<priority>` (home `1.0`, about `0.9`). A script `scripts/update-sitemap-lastmod.mjs` maintains lastmod.

### 6.4 CSP and security meta

**No Content-Security-Policy meta and no referrer meta on any page.** The parent loads third parties: Google Fonts, GSAP and ScrollTrigger (cdnjs), Lenis (jsDelivr), EmailJS (jsDelivr, with SRI, contact page only), and a **Piwik PRO analytics inline script on the home page** (`index.html` lines 38 to 46, `https://vantixiasec.piwiksandbox.com/`). None of these should be mirrored; the new site's CSP and no-analytics rule are stricter than the parent. External links on the parent use `rel="noopener"` only; the brief requires `rel="noopener noreferrer"`.

### 6.5 Meta worth mirroring (pattern, from `index.html` lines 5 to 29)

```html
<meta property="og:site_name" content="Vantixia">
<meta property="og:locale" content="en_IN">
<meta property="og:type" content="website">
<meta property="og:url" content="https://vantixia.in/">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://vantixia.in/">
<link rel="icon" href="/img/favicon.ico" type="image/x-icon">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
```

### 6.6 JSON-LD worth mirroring (home page)

- `Organization`, `"@id": "https://vantixia.in/#organization"`, `"name": "Vantixia"`, `"legalName": "Vantixia Cybersecurity"`, `"url": "https://vantixia.in/"`, `"logo"` ImageObject `https://vantixia.in/img/vantixia-mark.png` 157x120, `"email": "info@vantixia.in"`, address Delhi / IN, `sameAs` the three company socials, `founder` referencing `https://vantixia.in/about/#rajnish-kumar`.
- `ProfessionalService`, `"@id": "https://vantixia.in/#service"`, `"parentOrganization": { "@id": "https://vantixia.in/#organization" }`, `"areaServed": ["US", "GB", "EU", "AU", "AE", "IN"]`.

For the new site: `parentOrganization` should reference `https://vantixia.in/#organization` and `founder` should reference `https://vantixia.in/about/#rajnish-kumar`, so the graphs link up.

---

## 7. Other Useful Notes

- **Nav structure** (header, all pages): brand link "/" (aria-label "Vantixia home") then Home `/`, Services `/services/`, Research `/research/`, About `/about/`, Blog `/blog.html`, Contact `/contact/`, red button "Book a call" (cal.com, new tab). Mobile: `.nav-toggle` button with `aria-expanded` and `aria-controls="siteNav"`, nav `aria-label="Main navigation"`.
- **Footer**: four columns ("Navigate", "Capabilities", "Direct line") plus brand column; bottom row copyright, MSME line, PRIVACY / TERMS / SECURITY links (`/privacy/`, `/terms/`, `/security-policy/`).
- **Shared page furniture**: skip link "Skip to content" to `#main`; 2px top scroll-progress bar; `#net-bg` canvas; back-to-top button; section numbers rendered huge and faint; eyebrows in the form "//: 0N LABEL".
- **Outbound links**: all external links use `target="_blank" rel="noopener"`. No existing link to a tech subdomain (the parent-site link is the separate proposed diff in brief section 10).
- **Page titles**:
  - Home: "AI Penetration Testing & LLM Red Teaming | Vantixia"
  - About: "About Vantixia: Founder-Led AI Security Testing, India"
  - Contact: "Contact Vantixia: Scope an AI or Web Penetration Test"
  - Title pattern: descriptive phrase with "Vantixia" either as a prefix ("About Vantixia: ...") or suffix ("| Vantixia").
- **Copy voice**: HUD / terminal flavour ("OPEN UPLINK", "SECURE TRANSMISSION", "SYS://VANTIXIA/FOUNDER", "> transmitting ..."), British spelling ("authorisation", "recognised", "defences"). Parent copy uses en dashes with `&nbsp;`; the new site must avoid dashes of that kind per hard rule 6.
- **Retest wording** is centralised in JS (`RETEST_POLICY = "three free retests"`); irrelevant to the new site except as a sign the owner prefers single-source copy.
- **Not public**: `cyberxield\internal\`, `.handoff\`, `Claude outputs\`, `.playwright-mcp\` are working files, not published content. Do not source facts from them.
