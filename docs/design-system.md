# Design System: Blueprint and Breach (Scroll-Story Rebuild)

Reference for everyone building pages on tech.vantixia.in. All styles live in `css/site.css`; the machine-readable summary is `DESIGN.md` at the repo root. The rebuild contract is `docs/superpowers/specs/2026-12-11-xql-rebuild-design.md`; typography follows vantixia.in by owner decision (`docs/reference/vantixia-in-typography.md`).

Principles: the page alternates two grounds by meaning. Paper chapters are building (cool drafting paper, blueprint-blue line work); ink chapters are breaking (near-black, and the only place the mark's red appears). Colour comes only from the V mark. No glows, shader backgrounds, glass, gradient text (except the 404 code) or invented proof.

## Shipped State (Rebuild Phase 7, 2026-12-18)

What the rebuild shipped, in one place; the sections below give the detail.

| Area | Shipped |
|---|---|
| Tokens | Palette constants `--c-*`, semantic tokens per ground (`[data-chapter="ink"]`, `[data-chapter="paper"]`), contrast verified by `tests/e2e/tokens.spec.ts` |
| Type | vantixia.in system: Chakra Petch (display), IBM Plex Sans (body), IBM Plex Mono (labels), Orbitron (wordmark); four faces preloaded |
| Chapters | Every page: ink hero, paper and ink chapters (paper = building, ink = breaking), ink close; header theme and compact state; edge rail on pages with four or more chapters |
| Home chapters | Hero (ink), Statement (ink), Published CVEs (ink), Built, Then Broken (ink, pinned), What We Build (paper), The Difference (ink), Seven Stages (paper), Proof (ink), Three Ways to Work With Us (paper), Founder (ink), Questions and Insights (paper), close (ink) |
| Moments | Home: `word-highlight`, `marquee-row`, `counter-rolls` (`data-moments-max="3"`). About: `word-highlight`. Others: none |
| Other motion | Hero V trace load draw, reading progress bar, Built, Then Broken pinned sequence, process `data-timeline` (Home and How We Work), list hairline draws, sticky service diagrams and the orbit (one pulse each) |
| 3D | Home hero mark (tilt, drag, idle, scroll split), started 3 s after load; docks into Built, Then Broken through `sketch`, `build`, `test`, `attack`, `release` on the pinned layout |
| Fallbacks | No JS, reduced motion, phones, no WebGL, Save-Data and low memory all show complete content; the 2D trace and figure stand in for the 3D mark |

## Stylesheet Structure (Rebuild Phase 1, 2026-12-11)

`css/site.css` declares `@layer tokens, base, chapter, layout, legacy, components, moments, utilities;`

| Layer | Holds |
|---|---|
| `tokens` | Palette constants (`--c-*`), the design doc's names (`--ink`, `--paper`, `--mark-blue`, `--mark-red`), and every type, space, shape and motion value |
| `base` | Element defaults, written only against tokens |
| `chapter` | `[data-chapter="ink"]` and `[data-chapter="paper"]` set the semantic colour tokens; the page itself is ink; `html[data-theme]` gives the header the chapter beneath it |
| `layout` | `.wrap`, `.grid`, `.chapter` (with `--h` for one or two screen heights) |
| `legacy` | The pre-rebuild component rules (header, buttons, index list, cards, timeline, forms, prose and the rest below), rewired to the semantic tokens so every page keeps working mid-rebuild. A block is deleted once its replacement exists in `components` |
| `components` | New components; they win over `legacy` |
| `moments` | Maps the design-lab moment vocabulary onto ours inside `[data-moment]` (`--ink` there is the text colour, `--bg` the ground, `--s-*` space, `--t-*` type) |
| `utilities` | Single-purpose helpers (`.visually-hidden`) |

Rule: components read semantic tokens only. Never read `--ink` or `--paper` for a colour inside a component; palette constants (`--c-*`) belong to the chapter layer.

## Tokens

### Palette Constants

| Token | Value | Use |
|---|---|---|
| `--c-ink` (`--ink`) | `#07090d` | Ink chapter ground (cool near-black; the old `#0c0d10` is retired) |
| `--c-ink-raised` (`--ink-raised`) | `#10141c` | Panels on ink |
| `--c-ink-raised-2` | `#171c26` | Panels on panels |
| `--c-paper` (`--paper`) | `#e8ebf0` | Paper chapter ground (cool drafting paper, not warm cream) |
| `--c-paper-raised` | `#f5f7fa` | Cards on paper |
| `--c-paper-sunk` | `#dde1e8` | Wells on paper |
| `--c-paper-ink` (`--paper-ink`) | `#0d1220` | Headings on paper |
| `--c-mark-blue` (`--mark-blue`, `--v-blue`) | `#0145c0` | The mark's blue: strokes, fills, line work, buttons and links on paper |
| `--c-mark-blue-light` / `-deep` | `#0569d1` / `#02178a` | The mark's light and shaded blue |
| `--c-mark-red` (`--mark-red`, `--v-red`) | `#e60d1e` | The mark's red: attack moments on ink only. 4.21:1 on ink, so never text |
| `--c-mark-red-deep` | `#9a0415` | The mark's shaded red |
| `--v-gradient` | blue to red, left to right | Progress bar, key rules, 404 code only |

### Chapter Tokens and Contrast

Measured with WCAG 2.x relative luminance (script, and again in the browser by `tests/e2e/tokens.spec.ts`, which fails any text token under 4.5:1 or UI token under 3:1 on any surface of either ground).

**Ink** (`:root`, `[data-chapter="ink"]`)

| Token | Value | on ground `#07090d` | on raised `#10141c` | on raised-2 `#171c26` |
|---|---|---|---|---|
| `--text-strong` | `#f4f6fa` | 18.42 | 17.04 | 15.77 |
| `--text` | `#dfe4ec` | 15.60 | 14.44 | 13.37 |
| `--muted` | `#9aa3b2` | 7.83 | 7.25 | 6.71 |
| `--faint` | `#8a93a3` | 6.44 | 5.96 | 5.51 |
| `--blue-text` | `#8fb0f5` | 9.20 | 8.51 | 7.88 |
| `--blue-text-hover` | `#b9cdfa` | 12.50 | 11.57 | 10.71 |
| `--red-text` | `#ff8f95` | 9.12 | 8.44 | 7.81 |
| `--ok` | `#8fc99a` | 10.43 | 9.65 | 8.93 |
| `--err` | `#f08a7e` | 8.20 | 7.59 | 7.02 |
| `--blue-ui` (3:1) | `#5f86e6` | 5.73 | 5.30 | 4.91 |
| `--red-ui` (3:1) | `#ff6670` | 7.01 | 6.49 | 6.00 |
| `--line-input` (3:1) | `#7d8494` | 5.31 | 4.92 | 4.55 |

Button: `--btn-text` `#07090d` on `--btn-bg` `#dfe4ec` (text), 15.60; on `--btn-bg-hover` `#f4f6fa`, 18.42. `--marker` (eyebrow marker) is `--red-text`. `--radius` 0.

**Paper** (`[data-chapter="paper"]`)

| Token | Value | on ground `#e8ebf0` | on raised `#f5f7fa` | on sunk `#dde1e8` |
|---|---|---|---|---|
| `--text-strong` | `#0d1220` | 15.63 | 17.40 | 14.24 |
| `--text` | `#1f2636` | 12.65 | 14.09 | 11.53 |
| `--muted` | `#4a5366` | 6.46 | 7.19 | 5.89 |
| `--faint` | `#566074` | 5.29 | 5.89 | 4.82 |
| `--blue-text` | `#0145c0` | 6.72 | 7.49 | 6.13 |
| `--blue-text-hover` | `#02178a` | 11.78 | 13.11 | 10.73 |
| `--red-text` | `#b00d1c` | 6.02 | 6.70 | 5.48 |
| `--ok` | `#1f6b33` | 5.48 | 6.10 | 4.99 |
| `--err` | `#a8261a` | 5.94 | 6.62 | 5.41 |
| `--blue-ui` (3:1) | `#0145c0` | 6.72 | 7.49 | 6.13 |
| `--red-ui` (3:1) | `#c40f1d` | 5.12 | 5.70 | 4.66 |
| `--line-input` (3:1) | `#6b7486` | 3.93 | 4.38 | 3.58 |

Button: `--btn-text` white on `--btn-bg` mark blue, 8.03; on `--btn-bg-hover` mark blue deep `#02178a`, 14.07. `--marker` is mark blue. `--radius` 6px.

Hairlines (`--line`, `--line-strong`: text colour at 14% and 30%) are decorative separators, not information carriers. Selection: mark red with white text on both grounds.

### Type (vantixia.in System, Task 1.2)

Owner decision 2026-12-11: the text styling follows vantixia.in. Full spec: `docs/reference/vantixia-in-typography.md` (source `cyberxield/css/cyber.css`). It supersedes the earlier Newsreader and Instrument Sans system and the "no ALL-CAPS eyebrow" rule.

| Family | Token | Role | Weights shipped |
|---|---|---|---|
| Chakra Petch | `--font-display`, `--font-display-caps` | h1 to h5, buttons, nav, stat numerals, pull quote, 404 code | 500, 600, 700 |
| IBM Plex Sans | `--font-body` | Body and UI text | 400, 500, 600 |
| IBM Plex Mono | `--font-mono` | Eyebrows, labels, breadcrumbs, chips, CVE IDs, footer headings and base bar | 400, 500 |
| Orbitron | `--font-wordmark` | `.brand__word` only | 700 |

| Role | Tokens | Value |
|---|---|---|
| Body | `--body-*` | 1rem, 400, leading 1.7; p margin 0 0 1em; `text-wrap: pretty` |
| h1 to h5 base | `--heading-*` | leading 1.15, `text-wrap: balance`, margin 0 0 0.6em |
| h1 | `--h1-*` | clamp(2.2rem, 5.5vw, 4.2rem), 700, 0.01em |
| Hero h1 | `--hero-*` | clamp(1.9rem, 3.5vw, 3rem), 700, leading 1.1, 0.01em, uppercase |
| Inner page h1 | `--h1-*`, `--page-head-case` | h1 size, 700, uppercase |
| h2 / h3 / h4 / h5 | `--h2-*` to `--h5-*` | clamp(1.7rem, 3.4vw, 2.6rem) 600 / 1.25rem 600 / 1.05rem 600 / 1rem 600 |
| Card h3 | `--card-h3-*` | clamp(1.4rem, 3vw, 2.05rem), 600, leading 1.18 |
| Lead / page sub | `--lead-*`, `--page-sub-*` | 1.08rem, leading 1.7, muted, 54ch / 1.05rem, 68ch |
| Eyebrow | `--eyebrow-*` | Plex Mono 0.74rem, 0.22em, uppercase, muted; `//:` marker at 500 in `--marker` (red family on ink, mark blue on paper), then a 1px gradient rule up to 220px; under 40rem block, 0.16em, no rule |
| Buttons | `--btn-*` | 0.92rem, 600, 0.08em, uppercase |
| Nav / drawer / nav button | `--nav-*` | 0.88rem 500 0.12em uppercase / 1.05rem / 0.78rem |
| Footer | `--footer-*` | headings Plex Mono 0.72rem 0.24em uppercase; links and tagline 0.92rem; base bar Plex Mono 0.72rem 0.1em |
| Breadcrumb | `--crumb-*` | Plex Mono 0.74rem, 0.14em; separator in `--marker` |
| Stats | `--stat-*` | numeral clamp(1.6rem, 2.6vw, 2.2rem) 700 leading 1; label 0.82rem leading 1.5 |
| CVE card | `--cve-*`, `--chip-*` | kicker Plex Mono 0.78rem 0.14em uppercase; title 1.45rem 600; chips Plex Mono 0.75rem 0.04em uppercase |
| Prose / legal | `--prose-*`, `--legal-h2-size` | 1.02rem, leading 1.7, 76ch; headings margin 1.8em 0 0.6em; legal h2 clamp(1.25rem, 2.3vw, 1.6rem) 600 with a mono numeral |
| 404 code | `--code-404-size` | clamp(5rem, 18vw, 11rem), 700, gradient `--blue-text` to `--red-text` (the pure mark blue is 2.48:1 on ink) |
| Decorative numerals | `--deco-num-*` | clamp(80px, 9vw, 130px), 700, opacity 0.06, hidden under 40rem |

Components: `.h-two__rest` (two-tone heading, second sentence in `--blue-text` on its own line), `.eyebrow` (marker in `<b>`), `.stat__num`/`.stat__label`, `.cve-card__kicker`/`.cve-card__title`, `.chip`, `.pull-quote`, `.num-deco`.

Loading: `font-display: swap`; metric-matched Arial fallbacks per weight band, calibrated on the site's own headings and paragraphs, plus `Chakra Petch Caps Fallback` tuned on uppercase for the caps roles (`scripts/font-metrics.mjs`; `scripts/qa-font-swap.mjs` finds which font moves a block). Preloaded on every page: Chakra Petch 700, 600 and 500 and IBM Plex Sans 400 (about 51 KB), so every face above the fold is ready at first paint and CLS measures 0.0000 on Home, About and Web Apps, desktop and mobile.

Rules: heading source text stays Title Case (uppercase only through CSS on the hero h1, inner page h1, nav, buttons, eyebrows and footer headings); British spelling; no em dashes. Specimen: `docs/qa/rebuild/type.html` (not published), checked by `scripts/qa-type-specimen.mjs`.

### Space, Layout, Shape, Motion

- Spacing: `--space-1` to `--space-7` (4px to 48px), fluid `--space-8` (48 to 80px), `--space-9` (64 to 100px), `--chapter-pad` (72 to 144px, chapter padding).
- `.wrap`: max 1320px, fluid `--gutter`. `.grid`: 12 columns from 60rem, children span `--span`. `.chapter`: full-bleed band; `--h: 1 | 2` for one or two screens.
- Radius: `--radius-ink` 0, `--radius-paper` 6px, exposed per chapter as `--radius`.
- Motion: `--ease-out`, `--ease-draw`, `--dur-fast` 160ms, `--dur` 280ms, `--dur-slow` 900ms, `--dur-draw` 700ms, `--stagger` 70ms, `--v-angle` 33.2deg.

## Chapters, Header Theme and Edge Rail (Task 1.3)

`js/chapters.js` (ES module, `// @ts-check`, loaded with `<script type="module" src="/js/chapters.js">`) reads the page's top-level `[data-chapter]` sections:

- `<html data-theme="ink | paper">`: the ground of the chapter under the header's bottom edge. The chapter layer gives `html[data-theme="paper"] .site-header` the paper tokens, so the sticky header always takes the chapter beneath it. Without script the header stays ink (the page default).
- `.site-header[data-compact]`: set once the first chapter is behind the header. Compact is drawn with transform and opacity only (the mark scales to 0.85, "TECHNOLOGIES" fades); the header never changes height, so nothing moves and `--header-h` stays true.
- Edge rail: `<nav class="rail" aria-label="Page chapters" data-rail><ol class="rail__list"><li><a class="rail__link" href="#chapter-id"><span class="rail__label">Name</span></a></li>...</ol></nav>`, placed after the header. Fixed to the right edge from 64rem, hidden below. Each mark is a short rule in `--muted`; the current chapter (the one under the middle of the screen) gets `aria-current="true"`, a longer rule in `--marker`. The name shows on hover and keyboard focus. `<html data-rail-theme>` gives the rail the tokens of the chapter it sits over.
- A rail link scrolls to its chapter (smooth unless reduced motion), updates the hash and moves focus to the chapter's first h1 to h3 (made focusable with `tabindex="-1"` by script). The rail goes inert while the mobile menu is open, like the rest of the page.
- Tests: `tests/e2e/chapters.spec.ts` against `tests/e2e/fixtures/chapters.html`.

Page template (task 1.4): `docs/page-template.html` starts every new page: ink hero chapter (breadcrumbs, two-tone h1, one sentence, one button), the edge rail, paper and ink chapter stubs (`.chapter__head`: eyebrow, h2, optional intro, one column), and the ink close; header and footer marker pairs for `npm run sync`; `/js/chapters.js` as a module. The footer partial is an ink chapter (`data-chapter="ink"`), so the header and rail theme correctly over it. `tests/e2e/template.spec.ts` stamps the partials into the template and checks it at 1440, 390 and 320.

## Components (Legacy Layer, Rewired to Semantic Tokens)

Phase 5 (2026-12-12) moved every page onto chapters and removed the pre-rebuild `.section`, `.section-head`, `.section-label`, `.cta-band`, `.service-index`, `.process-line` and the V decorations (`.section--v`, `.cta-band--v`, `.page-hero--v`, `data-parallax="stroke"`) from the stylesheet.

The sections below describe the pre-rebuild components that live in the `legacy` layer. Their colour names are now the semantic tokens (`--ivory` became `--text`, `--ivory-bright` `--text-strong`, `--stone` `--muted`, `--rule` `--line`, `--ink` `--ground`, `--ink-raised` `--raised`). The 3D Logo section remains current.

### Layout (Chapters)

```html
<section class="chapter chapter--tight" data-chapter="paper" id="ch-services" aria-labelledby="list-title">
  <div class="wrap">
    <header class="chapter__head">
      <p class="eyebrow"><b>//:</b> Services</p>
      <h2 id="list-title">What We Build</h2>
      <p class="lede">Optional intro.</p>
    </header>
    ...
    <p class="section-foot"><a class="btn btn--text" href="/process/">See how we work</a></p>
  </div>
</section>
```

Every direct child of `main` is a `section[data-chapter]` (ink or paper) with an id; the first is the ink hero (`chapter page-hero`), the last the ink close (`chapter close`). `chapter--tight` is the inner-page padding (`--space-9`). Two chapters of the same ground are separated by a hairline. A page with four or more chapters carries the edge rail, one link per chapter. Number labels only where the content really is a sequence. `.split` gives a 5/7 two-column layout (`.split--wide-left` 7/5); `.lede` is the grey intro paragraph; `p.section-foot` and `p.section-foot-link` read at 58ch.

### Service rows and the sticky diagram (Phase 5)

`<div class="build" data-build [data-diagram="n"]><ol class="build__list">` with `li.build__item > .build__link` (an `a` on the Services overview, a `div` for deliverables) holding `h3.build__title` and `p.build__desc`; the overview adds `dl.build__facts` under each link. `js/site/diagrams.js` adds the sticky panel from 60rem: one diagram per row on the overview and on Home, or, with `data-diagram="n"`, the one diagram of service n shared by every row (service pages; n follows the order product-discovery 0, web-apps 1, mobile-apps 2, apis-backends 3, ai-llm-integration 4, cloud-devops 5, qa-automation 6, secure-code-review 7). The diagram is decorative (`aria-hidden`); its pulse runs once.

### Buttons and links

| Class | Use |
|---|---|
| `.btn .btn--primary` | The one main action per view (ivory fill). |
| `.btn .btn--secondary` | Second action (hairline border). |
| `.btn .btn--text` | Secondary action in running layout ("Compare engagement models"): ivory, underlined, with a drawn arrow that moves on hover. The arrow is CSS only; do not add an icon or arrow character to the label. |
| `.btn--small` | Compact size (header). |
| `.btn-row` | Wrapping row of buttons. Below 480px every button in a row goes full width and stacks. |
| `.link-out` | Blue (`--blue-text`) external link with a decorative north-east arrow. Always `rel="noopener noreferrer"`. Wraps on phones, stays on one line from 48rem. In the header (`.site-nav .nav-out`) the text is stone and only the arrow is blue, so Start a Project leads. |

Button labels are a verb plus an object: "Start a Project", "Book a Scoping Call".

### Index list (signature element)

Numbered contents-page list with hairline rules; used for services. Add `data-reveal="rule"` to draw the rules on scroll (the words never move).

```html
<ol class="index-list" data-reveal="rule">
  <li><a class="index-item" href="/services/web-apps/">
    <span class="index-item__num">02</span>
    <span class="index-item__title">Web Application Development</span>
    <span class="index-item__desc">One-line outcome.</span>
  </a></li>
</ol>
```

### Cards

```html
<div class="card-grid card-grid--3">        <!-- --2, --3 or --4 -->
  <article class="card">
    <p class="card__label">Optional label</p>   <!-- only if it carries information -->
    <h3 class="card__title">Dedicated Squad</h3>
    <p class="card__body">Summary.</p>
    <dl class="card__meta"><dt>Best for</dt><dd>...</dd></dl>
  </article>
</div>
```

Whole-card links: put `class="card card--link"` on an `<a>`. Never nest cards.

`.card-grid--open` (add beside `--2` or `--3`) sets the same card markup as hairline-topped columns with no box or fill. Prefer it for short groups that need no container (engagement models on Home and Engagements, the two practices on About). With a `.card__meta`, the subgrid still lines titles, bodies and meta rules up across the row; the meta row aligns to its top, so a longer answer only extends downwards.

### Points, timeline

- `.points`: an `<ol>` of `<li><h3>..</h3><p>..</p></li>`, auto-numbered 01, 02. Three across on wide screens; body text is ivory. Add `.points--2` for two across from 48rem (four principles on About).
- `.timeline`: full process page and its set-piece. See the markup comment above `.timeline` in `site.css` (`.timeline__step`, `.timeline__num`, `.timeline__title`, `.timeline__facts` with three `dt`/`dd` pairs). From 60rem the stage numeral is display size (`--step-5`) in the left rail, the title is `--step-4`, "What happens" runs full width in ivory, and the other two facts sit side by side under hairlines.
- `.facts`: standalone fact list, `<dl class="facts"><div><dt/><dd/></div></dl>`. Each fact sits under its own hairline, ivory `--step-0` text; two columns from 48rem, three from 60rem when there are three or five facts.

### Founder strip

`.founder` with `.founder__id` (label, `.founder__name`, `.founder__role`), `.founder__text` (`.founder__bio`, `.founder__creds`) and `.founder__proof` (`.cve-list`). Founder facts are verbatim from `vantixia-info/parent-brand-notes.md`; never extend them.

### FAQ

```html
<div class="faq">
  <details>
    <summary class="faq__q">How Do We Start?</summary>
    <div class="faq__answer"><p>Answer.</p></div>
  </details>
</div>
```

Native `<details>`: keyboard and screen reader support for free; no JS. Put the question text directly in the `summary` with `class="faq__q"` (no heading inside: a heading in `summary` loses its role in some screen readers). Questions are title case, and FAQPage JSON-LD `name` values must match the visible question exactly.

On the FAQ page each group is `<div class="split faq-group"><header>label + h2</header><div class="faq">...</div></div>`; from 60rem the header stays pinned beside its questions.

### Close chapter

`section.chapter.close[data-chapter="ink"]#ch-close > .wrap > h2.close__title + .close__layout > .close__copy (p.lede, .btn-row)`. End every page with it except legal pages and the 404. Home adds the founder card.

### Page hero and breadcrumbs

`section.chapter.page-hero[data-chapter="ink"]#ch-intro` with `nav.breadcrumbs[aria-label="Breadcrumb"] > ol > li`, the last item `<span aria-current="page">`. Then one `h1` and a `.lede`. That stacked form is used by Contact, Insights, articles (`.page-hero--article`, h1 at 22ch) and legal pages (`.page-hero--legal`, tighter bottom padding).

Interior pages with actions use the split hero:

```html
<section class="page-hero" aria-labelledby="page-title">
  <div class="wrap page-hero__layout">
    <nav class="breadcrumbs" aria-label="Breadcrumb">...</nav>
    <h1 id="page-title">Services</h1>
    <div class="page-hero__copy"><p class="lede">...</p><div class="btn-row">...</div></div>
  </div>
</section>
```

Stacked on phones and tablets with the Home display size and an ivory lede. From 64rem the breadcrumbs run along the top of the left column, the copy takes a right column spanning both rows, and the title sits at the foot of the left column, so title and copy end on one base line (no dead block under a short title). Breadcrumb links have a 44px tall hit area under 48rem.

### Comparison table

```html
<div class="table-scroll" role="region" aria-label="Engagement models compared" tabindex="0">
  <table class="compare">
    <caption>Engagement models compared</caption>
    <thead><tr><td></td><th scope="col">Fixed Scope Project</th>...</tr></thead>
    <tbody><tr><th scope="row">Best for</th><td>...</td>...</tr></tbody>
  </table>
</div>
```

Below 48rem the table stacks: each row becomes a block titled by its row header, and every `td` needs `data-label="Model name"` (shown as a mono label), with explicit ARIA roles on the table, row groups, rows and cells so the semantics survive the display change. From 48 to 64rem it scrolls with a 9rem sticky row header (on a raised band the sticky header takes `--ink-raised`). From 64rem it is the Engagements set-piece: no outer box, a strong rule above and below, model names at `--step-2`, and a hairline between model columns.

### Forms

```html
<form class="form form--2col" novalidate>
  <div class="field">
    <label class="field__label" for="name">Name</label>
    <input class="input" id="name" name="name" autocomplete="name" required aria-describedby="name-error">
    <p class="field__error" id="name-error"></p>
  </div>
  <div class="field">
    <label class="field__label" for="company">Company <span class="field__optional">(optional)</span></label>
    <input class="input" id="company" name="company" autocomplete="organization">
  </div>
  <div class="field field--full">
    <label class="field__label" for="type">Project type</label>
    <select class="select" id="type" name="type">...</select>
  </div>
  <div class="field field--full">
    <label class="field__label" for="notes">What are you building?</label>
    <p class="field__hint" id="notes-hint">A short paragraph is enough.</p>
    <textarea class="textarea" id="notes" name="notes" aria-describedby="notes-hint"></textarea>
  </div>
  <fieldset class="choice-group">
    <legend>Existing code?</legend>
    <label class="choice"><input type="radio" name="code" value="yes"> Yes</label>
  </fieldset>
  <div class="hp-field" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="form__actions"><button class="btn btn--primary" type="submit">Send Project Details</button></div>
  <div class="notice notice--success" role="status" hidden><p class="notice__title">Sent</p><p>...</p></div>
  <div class="notice notice--error" role="alert" hidden><p class="notice__title">Not sent</p><p>...</p></div>
</form>
```

Error state: add `field--error` to `.field`, `aria-invalid="true"` to the control and fill its `.field__error` (empty errors are hidden). Busy button: `aria-busy="true"` or `disabled`.

### Article prose and table of contents

`.prose` styles plain HTML (h2 to h4, lists, blockquote, inline `code`, `pre > code`, tables, hr) at reading width. Article page layout:

```html
<div class="wrap article-layout">
  <aside class="article-layout__toc">
    <nav class="toc" aria-labelledby="toc-title">
      <h2 class="toc__title" id="toc-title">On this page</h2>
      <ol><li><a href="#section-id">Section</a></li></ol>
    </nav>
  </aside>
  <article class="article-layout__body prose">...</article>
</div>
```

`.article-meta` (mono line under the h1: author, date, reading time) and `.aside-box` (related services box) complete the template.

### Other

- `.skip-link`: included in the header partial; first Tab stop on every page.
- Focus: 2px `--blue-text` outline on `:focus-visible` everywhere; do not remove it.
- `.visually-hidden`: text for screen readers only.
- `.figure-line`: fine-line SVG figure set on the page with no box or fill (draw a "Fig." header rule and a closing rule inside the SVG) (ivory strokes via `currentColor`, `.fig-strong` for emphasis, secondary lines via `stroke-opacity` in markup). Give the `<svg>` `role="img"` and a `<title>`. Stroke width and label sizes are set in CSS in SVG user units: label `<text>` with `.fig-meta` (header line), `.fig-name` (stage name) or `.fig-sub` (one-line note); do not put `font-size` or `stroke-width` attributes in the markup.
- Reveal on scroll: `data-reveal="rule"` and `data-reveal="rows"` (index list hairlines draw) and `data-reveal="draw"` (the Home hero mark), see Motion. The fade and rise and the heading wipe are retired (Phase 2): no words are ever hidden to be revealed.
- `[data-year]`: replaced with the current year by `site.js`.

### Contact, insights and legal helpers

From `docs/css-requests.md` 4 to 10: `.article-layout > *` may shrink (wide `pre` scrolls inside the column); `[hidden]` always hides; `.post-item__link` (stretched row link), `.post-item__date` (mono at every width), `.post-item__meta`, `.post-item__tags`; `ul.checklist` (hollow square markers); `.contact-social`; `.contact-aside` (grid, sticky from 64rem) with `.contact-channels` in one column; `.choice-group__row`; `.textarea--short`; `.form__status`; `.form__privacy`; `.contact-checklist__foot`; `.prose__note`; `.article-related`; `.prose__num`; `.prose--legal`.

## Shared Header and Footer

Edit only `partials/header.html` and `partials/footer.html`, then `npm run sync`. The script stamps them between the marker comments in every `**/index.html` and `404.html`, and sets `aria-current="page"` (exact page) or `aria-current="true"` (a page inside that section) on the header nav link. `npm run sync:check` fails if any page is out of date.

## Scripts

| Command | What it does |
|---|---|
| `npm run sync` | Stamp header and footer into all pages. |
| `npm run serve` | Local server on http://127.0.0.1:5173 (folder `index.html`, 404 fallback). |
| `npm run shoot -- /path/ name` | Full-page screenshots at 1440 and 390 into `docs/qa/`, fails on console errors, CSP violations or external requests. In Git Bash prefix with `MSYS_NO_PATHCONV=1`. |
| `npm run og` | Re-render `img/og-default.png` (server must be running). |
| `npm run mesh` | Re-bake `js/logo-mesh.js` (the 3D hero mark) from `scripts/vendor/vantixia-mark.js` with three.js in Node (devDependency only, never published). |
| `npm run typecheck` | TypeScript 7 check of the new ES modules (`jsconfig.json`: `js/chapters.js`, `js/scroll.js`, `js/site/**` and the typed `js/motion.js`). |

The rebuild QA scripts (`scripts/qa-*.mjs`) are listed in the README under Checks.

## Changes From Polish Pass

Existing class names are unchanged; only their styles moved. Points for anyone building pages:

- **Home hero markup** changed. It is now `.hero > .wrap.hero__layout` holding `h1.hero__title`, `.hero__copy` (`.lede`, `.btn-row`, then `p.hero__credit`) and `figure.hero__figure.figure-line`, placed with grid areas: stacked on phones, title across with copy and figure side by side from 768px, title and copy left with the figure as a full-height right column from 1024px (the hero fills the first viewport). The unused `.hero__kicker` and `.hero__body` styles were removed in the code review clean-up (2026-12-11).
- **New class `.hero__credit`**: a mono credit line with a short leading rule, used under the hero actions for "The engineering practice of Vantixia".
- **Hero figure** redrawn as a vertical five-stage diagram (viewBox 320 by 470) so it reads at desktop size; see `.figure-line` above for the label classes.
- **Type scale** raised: body, card bodies, index descriptions and process notes are 17 to 18px on desktop; buttons are 17 to 18px with a 52px minimum height; mono labels are at least 12.5px. Pages that set `font-size: var(--step--1)` on running text will now get 15 to 16px; prefer `--step-0` for anything people read.
- **Cards** in a `.card-grid` join the row grid (CSS subgrid) from 960px when they have a `.card__meta`, so titles, bodies and "Best for" rules line up across a row. Keep the child order label (optional), title, body, meta.
- **`.points`** headings reserve two lines on wide screens so the paragraphs start level.
- **`.process-line`** stage 05 (Secure) carries a filled node and brighter note; it lays out in rows of two from 768px and four then three from 960px.
- **Hero figure** marks the attack stage with a bracket on the right rather than a dashed box.
- **`.btn--text`** now draws an arrow with `::before` and `::after`; do not add those pseudo-elements to it elsewhere.
- **`.nav-link`** hover and current underline is an `::after` rule instead of a background gradient (same look).
- **`.notice`** no longer has a thick coloured left edge; success and error now colour the whole hairline border.
- **Rhythm**: `--space-9` (section padding) is 64 to 100px, section heads sit closer to their content, and a hairline rule now separates the hero from the first section.
- **Detector config** (`.impeccable/config.json`): Instrument Sans is kept as the body face and allow-listed for the overused-font rule. Low-contrast findings on Home, 404, the page template, the services index and the AI and LLM service page are allow-listed per file because the static scan measures against white; a computed-colour check in Chromium shows every text node at 5.19:1 or better on those pages.

## Changes From Design-Review Pass

From `docs/qa/design-critic-review.md`. No class was renamed or removed.

- **`--faint`** raised to `#9a9487` (5.70 : 1 even on `--ink-raised-2`).
- **New:** `.service-index` (Services ledger), `.card-grid--open`, `.points--2`, `.faq-group`, `summary > h3` in `.faq`.
- **`.page-hero__layout`** from 64rem: title and copy end on one base line (see Page hero).
- **`.card__meta`** in a subgrid row aligns to the row top, fixing the misaligned "Best for" rules.
- **`.timeline`** from 60rem: display-size numerals, `--step-4` titles, "What happens" full width.
- **`.compare`** from 64rem: open ruled spread with column hairlines; the phone stacking no longer touches other `.table-scroll` wrappers.
- **`.figure-line`**: no fill, border or padding.
- **`.hero__credit`**: from 64rem sits at the foot of the copy column, level with the figure's base.
- **`.btn--text`**: the arrow is sized in em, so it scales with the label.
- **`.cve-list__id`**: ivory with a quiet underline; cyan is kept for link-outs.
- **Header link-out**: stone text, cyan arrow only.
- **`.points p`**: ivory.
- **`.brand__word`**: 0.8125rem at all widths; the form error glyph is 0.75rem. Nothing renders below 12px.
- **`.split > div > .lede`** is ivory; a following plain `.section-foot-link` is stone at `--measure`.
- **`.link-out`** may wrap below 48rem; `.split` columns may shrink (fixes a 445px-wide page at 390 on Secure Code Review).

## Motif: the V's Slanted Strokes

The mark's strokes lean 33.2 degrees off vertical (measured from the PNG: 0.655 px across per px down), are cut horizontally, and run stroke to gap at about 2 : 1; the blue strokes lean one way and the red the other. Everything below is derived from that. It is a signature, not a texture: use it where listed, never as a background on every element.

| Class | What it is | Where it is used |
|---|---|---|
| `.v-glyph` | Two blue strokes and one red at the mark's angle, a CSS mask over the brand gradient. `<span class="v-glyph" aria-hidden="true"></span>`, sized in em. | Available for list markers and small labels. |
| footer rule | The same glyph on the footer's top rule (automatic, every page). | Shared footer. |
| `.timeline__step--secure` | The Secure stage's node fills red instead of blue on the process timeline. | Process page. |
| `.v-trace` | An SVG line trace of the mark in its own 157 by 120 coordinates: per stroke, a `.v-trace__fill` (light fill) and a `.v-trace__line` (hairline, `pathLength="1"`). Piece colour from `.v-trace__piece--blue` / `--red`; `.v-trace__d1` to `__d3` stagger the draw. In the hero the trace is three stacked SVGs in one box (`.v-trace__layer--guides`, `.v-trace__layer--fills`, then the hairlines), so the fades and parallax run as composited opacity and transform and only the hairlines repaint while drawing; the guides are long hairlines that continue the stroke edges. | Hero (`.v-trace--hero`), 404 (`.v-trace--broken`, the red stroke dashed and knocked out of place), Home sequence (`.v-trace--seq`). |
| `.sequence__step::before` | The glyph as a list marker beside the active step's number. | Home sequence, pinned mode. |

The raster logo (`img/vantixia-mark.png`, `.webp`) is always used unmodified. The trace is a drawing of its strokes (hairline outlines and a light fill), never a solid copy of the mark and never a different logo. Copy the stroke paths from `index.html` (hero) when you need the trace elsewhere.

## Motion

Files (Rebuild Phase 2, 2026-12-12): `js/scroll.js` (the page's one requestAnimationFrame loop, and Lenis on desktops), `js/motion.js` (a module on every page, after `site.js`), `js/moments/` (the design-lab moments, loaded only on pages that use one) and the "Brand motif and motion" section near the end of `css/site.css`. No CDN, no inline scripts or styles: JS only sets classes, attributes and CSS custom properties (`element.style.setProperty`), which the CSP allows.

Scroll engine (`js/scroll.js`):
- Lenis 1.3.30 (vendored, MIT) smooths the mouse wheel only on `(hover: hover) and (pointer: fine)` without reduced motion; it is fetched on those devices only, when the page goes idle, and started by the first wheel event (so it adds nothing to page load: its classes on `<html>` restyle the page, which cost Lighthouse mobile about 330 ms of blocking time when it started at load). That first wheel scrolls natively. Touch screens, pens and reduced motion keep native scroll. `<html data-scroll="smooth" | "native">` records the choice.
- Lenis scrolls the window itself, so the keyboard, the scrollbar, anchor links, focus moves and find-in-page all stay native and Lenis follows them. A key press or a same-page link click stops a wheel glide first; the open mobile menu stops Lenis. Lenis's `anchors` option is off on purpose.
- One loop: each frame advances Lenis first, then runs the scroll tasks (`addTask({ read, write })`), `onScroll(fn)` listeners and `frame(fn)` callbacks, so every reader sees this frame's position. `js/chapters.js`, `js/motion.js` and `scrub()` in `js/moments/lib.js` all run on it. The loop sleeps when nothing is due.

Moments (`js/moments/`, from the design lab):
- Put `data-moment="<id>"` (and optional `data-moment-opts='{...}'`) on the host; `motion.js` imports `js/moments/moments.js` only when the page has one. One or two moments a page; an id once.
- Every moment shows its finished state without script, under reduced motion, on a phone (all but `word-highlight`) and when its module fails. A scrubbed moment that hides words near the screen (`line-carries-colour`, `closing-lift`) puts them back as written whenever it is far from the screen (`scrub(..., { rest })`), so a full-page capture or a print never shows a blank chapter.
- Site changes to the lab copies (each marked `site:` in the file): `lib.js` scrub runs on the shared loop and has `rest`; `pinned-chapters` divides steps with a top hairline and draws the open step's hairline in the accent (no accent border down one side, impeccable side-tab); `marquee-row` also pauses while focus is inside it; the `.loop-pause` button is styled in `site.css` (layer moments).

Rules:
- Transform and opacity only. No layout properties, no scroll-jacking: the page always scrolls natively (Lenis moves the native scroll position; it never transforms the content).
- Nothing that carries words is hidden to be revealed: no fade-in on cards or sections, no heading wipe, no row rise, no text parallax. Strokes may draw (list hairlines, the timeline line and nodes, the V trace). The words that move are a moment's, and only one or two moments a page.
- The single allowed exception: the `stroke-dashoffset` load draws of the V trace (the Home hero and the 404 trace; the Built, Then Broken figure steps with opacity and transform only). They are short (0.7s) and repaint only a few hairlines in a small SVG, so they stay; nothing else may animate a paint or layout property.
- Scroll-driven parts use CSS `animation-timeline: scroll()` / `view()` where supported; `motion.js` provides the fallback (one IntersectionObserver for the stroke reveals, tasks on the shared loop for everything else).
- Content is complete and visible without JS. Under `prefers-reduced-motion: reduce` nothing animates: the progress bar stays as a static indicator (JS writes `--progress` on scroll, no animation), parallax offsets are zero, stroke reveals are skipped, the sequence is not pinned, moments show their finished state and every element rests in its final state.
- Scroll tasks are `addTask({ read, write })` (from `js/scroll.js`): every task reads its boxes first, then every task writes, so a frame never interleaves layout reads with style writes. Keep new tasks to that shape.
- Scroll-driven (`view()`) animations keep their element on a composited layer for as long as they exist (Chromium, whatever the fill mode). Never put one on a block of body text that stays on screen: text on a composited layer renders soft.
- `tests/e2e/motion.spec.ts` checks that no text is hidden on load on any page (with motion, with reduced motion, with JS off) and that every moment mounts and rests visible; `tests/e2e/scroll.spec.ts` checks the scroll engine.

### API

| Hook | Markup | What happens |
|---|---|---|
| Reading progress | `<div class="read-progress" aria-hidden="true" data-progress>` (in the header partial, every page) | A 2px `--blue-ui` bar at the top of the viewport scales with page scroll (CSS `scroll()`, else JS writes `--progress`). A red tip (`::after`, the last 8% of the bar) fades in over the last 10% of the page, so the bar ends in red only at the end of the read. Transform and opacity only. |
| Moment | `data-moment="<id>"` on the host, markup as in the moment's file header | See Moments above. Seven are available: `word-highlight`, `marquee-row`, `pinned-chapters`, `counter-rolls`, `line-carries-colour`, `lines-rise`, `closing-lift`. |
| Rule draw | `data-reveal="rule"` on an `.index-list` or `.service-index` | Hairlines draw in turn (IntersectionObserver). The rows' words never move. |
| Rows | `data-reveal="rows"` on a list whose `li` carry a `::before` rule (`.index-list`) | The hairlines draw row by row (staggered by `--stagger` using `--i`, set by JS) when the list enters. Until Phase 2 the rows themselves rose in; that is retired. |
| Heading wipe | retired (Phase 2) | It hid headings under a cover until a scroll-driven view timeline uncovered them, so a full-page capture showed blank headings below the fold. Headings now stand as written; a chapter that wants its heading to arrive uses the `lines-rise` moment. |
| Parallax | `data-parallax` on the element whose `transform` reads `--parallax` (`hero` for the hero mark) | The diagonal strokes drift up to 2.5rem against the scroll (CSS `view()`, else JS writes `--parallax`, -1 to 1). |
| Pinned sequence | `<section class="chapter sequence" data-chapter="ink" data-sequence>` (Home chapter 4, Built, Then Broken) with a `.sequence__dock` inside the figure for the 3D mark, and `.sequence__stage`, `.sequence__steps > li[data-step]`, `.sequence__figure` (see the markup comment in `site.css`) | On screens at least 60rem wide and 50rem tall (where all five steps fit under the header), JS adds `.is-pinned`: the section grows by 35svh per step, the stage sticks under the header in a compact layout (top-aligned, the intro line visually hidden but still read), and `data-step` (1 to 5) plus `aria-current="step"` follow the native scroll. CSS changes the figure per step: sketch outlines, then the blue strokes (fills at 0.55), then the red stroke strikes in at Attack; at Release the ink outlines fade out and the fills reach full opacity, so the mark stands in its true colours. Otherwise it is a stacked list with the complete figure. |
| Stroke accent | retired (Phase 5) | `.section--v` and `data-parallax="stroke"` were removed with the pre-rebuild sections. |
| Page hero glyph | retired (Phase 5) | `page-hero--v` was removed; inner heroes are plain ink chapters. `data-parallax="hero"` survives only on the Home `.hero__mark-inner`. |
| Process timeline | `data-timeline` on `ol.timeline`, `data-reveal="step"` on each `li.timeline__step` | A blue line (`.timeline::after`) grows over the grey rail with its tip at the middle of the viewport; each stage's node fills as the tip reaches it (red at `.timeline__step--secure`). The stages' words stand as written (their rise-in is retired, Phase 2). CSS view timelines where supported (with `view-timeline-inset: 0`, since the default inset takes on the page's `scroll-padding-top` and pushed the tip about 88px past the middle; the range starts 0.6rem later to match the line's `top`); otherwise JS adds `.is-drawing`, writes `--draw` (0 to 1, measured from the line's own top) and toggles `.is-reached`. Without JS and under reduced motion the line and nodes are complete. |
| Load draw | `.v-trace--hero` / `.v-trace--broken` | The trace draws itself once on load (stroke-dashoffset, 700ms, strokes staggered 60, 120 and 180ms), then its fill layer fades in (400ms from 500ms) and its guides (300ms from 600ms): about 0.9s in all. On Home the hero mark carries `data-reveal="draw"`: where it is not yet in view (phones, below the fold) the draw is held paused (`.is-pending`) and plays as it enters. Keep this the only load animation on a page: on Home, splitting it into composited layers took mobile Lighthouse total blocking time from about 600ms to under 100ms. |

| 3D hero mark | `data-logo3d` on the Home `.hero__mark` | See "3D Logo (Home Hero)" below. |

### Using it on a page

1. Make sure the page head has `<script src="/js/site.js" defer></script>` then `<script type="module" src="/js/motion.js"></script>` (the page template has both, plus the `/js/chapters.js` module). The progress bar comes with the header partial.
2. Give a page one or two moments at most (`data-moment`), and at most one stroke reveal per section (`data-reveal="rows"` or `"rule"` on an index list). A page that really needs more sets `<html data-moments-max="n">` (Home only, n = 3).
   Articles: nothing in the article body moves; the reading progress bar is the only motion. Legal pages: theme colours only (blue section numbers), no motif and no reveals.
3. Start from `docs/page-template.html`: ink hero, paper and ink chapters, ink close, edge rail when the page has four or more chapters.
4. Check the page with reduced motion on (DevTools rendering panel) and with JS off: everything must read in full.
5. Run `npm run sync`, `npm run lint`, `npm run typecheck`, then the Playwright suite (`tests/e2e/motion.spec.ts` sweeps every page for hidden text; `motion-404.spec.ts` covers the timeline).

## Changes From Brand and Motion Upgrade, Stage 1 (2026-12-11)

Home, header, footer and 404 only; other pages pick up the token changes but keep their layouts.

- **Tokens:** cyan retired; links, focus and link-outs use `--blue-text`. Near-black cooled (`--ink` `#0c0d10`), brand colours and tints added (see Colour). `theme-color` is `#0c0d10` on every page.
- **Header:** reading progress bar; the current nav link's rule is the brand gradient; the link-out arrow is blue.
- **Footer:** the motif glyph stands on the footer's top rule.
- **Home hero:** the five-stage figure moved into the new sequence section; the hero's right column is now the V trace (`.hero__mark`), drawn on load, with guide lines and parallax.
- **Home sequence (new section 01, "Built, Then Broken"):** the old Fig. 1 stages (Sketch, Build, Test, Attack, Release) with their lines from the process preview and The Difference copy; the following section labels moved up by one (02 to 08).
- **Home reveals:** headings use the wipe; the services list uses rows.
- **404:** the V trace with its red stroke dashed and knocked out of place.
- **Reveal code** moved from `js/site.js` to `js/motion.js` (one observer per page).

## Changes From Brand and Motion Upgrade, Stage 2 (2026-12-11)

The U1 primitives carried to the inner pages; no new system, one new fallback task in `js/motion.js` (`initTimeline`).

- **Inner page heroes:** `.page-hero--v` on Services, the eight service pages, Process, Engagements, About, FAQ, Contact, Insights and the three articles; `data-parallax="hero"` on all but the articles. The JS parallax fallback now finds `.page-hero` as well as `.hero`.
- **Heading wipes:** `data-reveal="wipe"` on every plain section `h2` (and the CTA band `h2`) on those pages except the articles. Card titles, the founder name, the contact aside title and post titles stay still.
- **Services:** the ledger uses `data-reveal="rows"` (was `rule`); the audit band is a `.section--v` with the scroll-tied stroke. **Service pages:** the security section is a `.section--v` with the scroll-tied stroke; Related Services uses `rows`.
- **Process:** the timeline draws with the scroll (`data-timeline`, `data-reveal="step"`, `.timeline__step--secure`).
- **Legal pages:** section numbers (`.prose__num`) in `--blue-text` (8.42 : 1); no motif, no reveals.
- **Rows and stages never sit half-transparent:** on CSS view timelines, `rows` (Home too) and `step` now rise across their range but are shown in one step (`steps(1, jump-start)`) as they cross the viewport's bottom edge. A partly faded row measured 1.2 : 1 in Lighthouse (axe checks off-screen text too), so a scroll-linked fade on text is not allowed.
- **Font fallback for weight 500:** a second `Instrument Sans Fallback` face (Arial at 104.7%) for 500 and 600. Arial has no medium weight, so buttons rendered narrower before the swap and a hero button pair rewrapped at about 1350px wide (CLS 0.08 on Process). Now 0.0001.
- **New reveal kind:** `data-reveal="step"`, handled by CSS view timelines where supported and by the plain fade and rise elsewhere.
- **Tests:** `tests/e2e/motion-404.spec.ts` checks reduced motion on Services, Process and an article too, and that the process line draws with the scroll and ends complete.

## Changes From Motion Review 2 (2026-12-11)

- **Pinned sequence:** pins only from 60rem wide and 50rem tall (was 40rem tall), in a compact, top-aligned stage with the intro visually hidden; 35svh of scroll per step (was 55svh). At 1280 by 720 and 1366 by 768 it is now the static stacked list. Release shows the mark in its true colours (fills 1, ink 0).
- **Hero load:** about 0.9s (was about 2s). On phones the draw waits until the mark scrolls into view (`data-reveal="draw"`, the existing reveal observer).
- **Progress bar:** `--blue-ui` with a red tip that fades in over the last 10% of the page; a static indicator under reduced motion.
- **Fallback loop:** tasks are `{ read, write }`, all reads before any write.
- **Rows:** time-based (IntersectionObserver), not scroll-driven, so finished rows are not composited and the ledger text is crisp.
- **Process timeline:** the tip sits at the middle of the viewport (inset and range corrected).
- **Inner page hero glyph:** 1rem lower, clear of the lede's last line.

## Changes From Final QA (2026-12-11)

- **Button rows on phones:** below 30rem filled and outline buttons stack at full width; a `.btn--text` link keeps its own width so its arrow stays beside the label.
- **Footer:** the Services list starts with "All Services" (`/services/`), so the footer alone reaches every top-level page when the menu script is unavailable. The base row (copyright and legal links) centres its items.
- **Removed:** the unused `.fig-flow` draw and its `fig-draw` keyframes.

## 3D Logo (Home Hero) (2026-12-11)

Plan: `docs/site-plan.md` section 10. Home only; the 2D trace stays the poster, the no-JS version and the fallback.

**Files**
- `js/logo3d.js` (ES module, renderer and interactions), `js/logo-mesh.js` (generated geometry), `js/vendor/ogl/` (OGL 1.0.11, Unlicense: `core/Renderer.js`, `core/Program.js`, `core/Geometry.js`, `math/Vec3.js`, `math/functions/Vec3Func.js`, unmodified, relative imports kept; licence in `LICENSE.txt`). All under `js`, which is on the build and serve allow-list.
- Geometry source: the owner's procedural model from the design lab (`lab3d/dist/vantixia-mark.js`), copied unmodified to `scripts/vendor/vantixia-mark.js`. `npm run mesh` builds it with three.js in Node, applies each facet pivot, and writes positions, flat normals, sRGB colour ramps, a tag (bit 0 red family, bit 1 gloss streak) and indices: 1279 vertices, 1052 triangles.
- Added JS, gzip: logo3d 6.2 KB (8.7 KB after the Phase 4 stage and dock logic), logo-mesh 12.6 KB, OGL 12.5 KB, the `initLogo3d` loader in `motion.js` about 1.4 KB; about 35.2 KB in all (budget 40 KB).

**Loading** (`initLogo3d` in `js/motion.js`): 3 s after `load` (`LOGO_DELAY`, rebuild Phase 4, open question 28), then at the next idle callback, so the start-up stays off first paint and out of Lighthouse's window. Skipped entirely under `prefers-reduced-motion: reduce`, `navigator.deviceMemory` below 4, `navigator.connection.saveData`, or without `WebGLRenderingContext` / `ResizeObserver`. The loader creates the canvas and its WebGL context itself, so a browser that cannot make a context never downloads the module. Visibility, the scroll split and the trace's box come from one `addTask({ read, write })` in the existing scroll loop; no new observers.

**Look**: the model's own per facet colour ramps (sampled from the logo), lit with the lab rig's key and fill directions: Lambert balanced so a face square to the viewer shows its ramp colour unchanged, a sharp clearcoat style highlight (stronger on the two gloss edges) and a faint cool rim. Colours are never tinted. Transparent canvas on the page's dark ground.

**Sequence and interactions**
- Handover: the 2D line draw plays (about 0.9s); when its animations finish, the slabs rise out of it (depth 0 to full, 1.1s, ease out) while the canvas fades in (`.is-live`) and the trace's lines and fills fade out (Web Animations, so the CSS load animations are untouched). The guide lines stay.
- Rest pose: 4 degrees down, 9 degrees toward the headline, with a breathing turn of 3 and 1.5 degrees.
- Pointer tilt (mouse and pen, anywhere over the hero): up to 15 degrees toward the pointer, eased; back to rest when it leaves.
- Drag to spin (any pointer, on the canvas): horizontal only, with inertia, then an under damped spring to the nearest front pose. `touch-action: pan-y`, so vertical swipes always scroll the page, phones included.
- Scroll split: as the hero scrolls away (0 to 50% of its height), the red family (outer and inner strips) lifts away (translate and a small turn) and rejoins on the way back.
- Rendering runs only while the hero is on screen and the tab is visible; DPR capped at 2; resized with a ResizeObserver on the canvas.

**Docking and stages** (rebuild Phase 4, `docs/qa/rebuild/phase4.md`): one canvas and one WebGL context. While the hero is in view the canvas lives in the hero figure; once the hero is off screen and Built, Then Broken is within about 1.5 screens, the canvas is moved into `.sequence__dock` and fades in there (and moves back on the way up). Past the chapter it is parked and draws no frames. In the dock `setStage(name, t)` drives five looks from the pinned sequence's `data-step` and progress:

| Stage | 3D look |
|---|---|
| `sketch` | Feature-edge wireframe, 1 px lines (506 edges derived at mount from the baked triangles) |
| `build` | The blue slabs fade in solid |
| `test` | A soft band of light sweeps down the slabs with the stage's progress |
| `attack` | The red family comes in solid and splits away (the hero's split amplitude) |
| `release` | The parts lock back into the mark (the hero's own resting look) |

The 2D figure steps aside (opacity only; box and accessible name kept) while the 3D mark is the picture. Docking happens on the pinned layout only (at least 60rem wide and 50rem tall, no reduced motion); elsewhere the 2D figure is stepped by `data-step` as before. Stage and dock logic live in `js/logo3d.js` (8.7 KB gzip); `js/motion.js` only publishes the step, progress and rect. Tests: `tests/e2e/logo3d-dock.spec.ts` (one context, stage per step, zero frames when parked, re-dock on scroll up, loss while docked, no WebGL, reduced motion, phone).

**Layout**: `.hero__canvas` is absolute inside `.hero__mark-inner`, overhanging the trace box by 20% on each side so turning slabs are not cropped (the hero clips the overhang). The projection puts the model's front plane exactly over the trace. No layout shift; Lighthouse CLS 0.0001 desktop, 0 mobile.

**Fallbacks**: a lost WebGL context, or a switch to reduced motion mid-visit, removes the canvas and cancels the fades, so the 2D trace returns as it was. The canvas is decorative (inside the `aria-hidden` figure); keyboard and screen reader users lose nothing.

**QA**: `tests/e2e/logo3d.spec.ts` (canvas present and live with WebGL, 2D only and no 3D requests under reduced motion). Screenshots in `docs/qa/logo3d/` (regenerate with `node scripts/qa-logo3d.mjs` and `node scripts/qa-logo3d-front.mjs`, server on 5174).
