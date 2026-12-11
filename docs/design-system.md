# Design System: Dark Editorial

Reference for everyone building pages on tech.vantixia.in. All styles live in `css/site.css`; all behaviour in `js/site.js`. Start every page from `docs/page-template.html`, then run `npm run sync`.

Principles: quiet, print-like, high-contrast serif headlines; hairline rules instead of boxes and glows; one restrained cyan used only for links, focus and the link-out to vantixia.in. No gradients, glows, grid backgrounds, cut corners or red (those belong to the parent). No stock photos or people. Spend boldness on type and the index list; keep everything else calm.

## Tokens

### Colour

| Token | Value | Use | Contrast on `--ink` |
|---|---|---|---|
| `--ink` | `#0e0d0b` | Page background | |
| `--ink-raised` | `#161512` | Raised bands, cards, form fields | |
| `--ink-raised-2` | `#1d1b17` | Inline code, rare third level | |
| `--ivory` | `#ece7dd` | Body text, primary button fill | 15.76 : 1 |
| `--ivory-bright` | `#f7f3ea` | Headings, emphasis | |
| `--stone` | `#a9a296` | Secondary text, intros, descriptions | 7.67 : 1 |
| `--faint` | `#9a9487` | Metadata and number labels only, never body copy | 6.44 : 1 (5.70 on `--ink-raised-2`) |
| `--rule` / `--rule-strong` | ivory at 14% / 30% | Hairlines, borders | decorative |
| `--cyan` / `--cyan-hover` | `#39d0ff` / `#8fe3ff` | Links, focus ring, external link-outs | 10.77 : 1 |
| `--ok` / `--err` | `#8fc99a` / `#f08a7e` | Form success and error states only | 10.17 / 7.99 : 1 |

Full ratio table (including on raised panels) is in the comment block at the top of `css/site.css`.

### Type

| Family | Token | Role | Weights shipped |
|---|---|---|---|
| Newsreader | `--font-display` | h1 to h4, statements, FAQ questions, index titles, pull-quotes | 300, 400, 400 italic |
| Instrument Sans | `--font-body` | Body, UI, buttons, nav | 400, 500, 600 |
| IBM Plex Mono | `--font-mono` | Number labels, metadata, code | 400, 500 |

Fluid scale (clamped between 360px and 1440px viewports): `--step--2` 12.5 to 13px (mono labels; nothing on the site renders below 12px), `--step--1` 15 to 16px (UI, nav, small print), `--step-0` 17 to 18px (body, card and list descriptions, buttons), `--step-1` 19 to 23px (lede), `--step-2` 23 to 32px (h3), `--step-3` 30 to 48px, `--step-4` 37 to 68px (h2), `--step-5` 42 to 84px (h1). The home hero title has its own clamp (42 to 78px).

Rules: headings and buttons in title case; link labels and labels in sentence case ("Read the full profile on vantixia.in", "See how we work, stage by stage"); never all caps, except the wordmark; body copy max about 68 characters (`--measure`).

### Space, layout, shape, motion

- Spacing: `--space-1` to `--space-7` (4px to 48px), fluid `--space-8` (48 to 80px) and `--space-9` (64 to 100px, section padding). A section head sits 40 to 64px above its content.
- `.wrap`: content container, max 1320px with fluid side gutters (`--gutter`).
- Grid: 12 columns, `--col-gap`. Editorial convention: labels sit in columns 1 to 3, headings and content start at column 4 (`.rail-offset` applies that indent to any block).
- Radius: `--radius` 2px on buttons and fields only. Cards are square.
- Motion: `--ease-out`, `--dur-fast` 160ms, `--dur` 280ms. Everything is disabled under `prefers-reduced-motion`.

## Components

### Layout

```html
<section class="section">           <!-- add section--raised for an alternate band, section--tight for less padding -->
  <div class="wrap">
    <header class="section-head">
      <p class="section-label"><span class="section-label__num">01</span> Services</p>
      <h2>What We Build</h2>
      <p class="section-intro">Optional intro.</p>
    </header>
    <div class="rail-offset">...</div>   <!-- aligns with the heading column on wide screens -->
    <p class="section-foot"><a class="btn btn--text" href="/process/">See how we work</a></p>
  </div>
</section>
```

Number labels only where the content really is a sequence (home sections, process stages). `.split` gives a 5/7 two-column layout (`.split--wide-left` 7/5, `.split--even` 1/1); its columns may shrink below their longest word. `.lede` is the large grey intro paragraph. Inside a split's content column (`.split > div > .lede`) the lede is ivory, and a following plain `p.section-foot-link` drops to stone at `--measure`.

### Buttons and links

| Class | Use |
|---|---|
| `.btn .btn--primary` | The one main action per view (ivory fill). |
| `.btn .btn--secondary` | Second action (hairline border). |
| `.btn .btn--text` | Secondary action in running layout ("Compare engagement models"): ivory, underlined, with a drawn arrow that moves on hover. The arrow is CSS only; do not add an icon or arrow character to the label. |
| `.btn--small` | Compact size (header). |
| `.btn-row` | Wrapping row of buttons. Below 480px every button in a row goes full width and stacks. |
| `.link-out` | Cyan external link with a decorative north-east arrow. Always `rel="noopener noreferrer"`. Wraps on phones, stays on one line from 48rem. In the header (`.site-nav .nav-out`) the text is stone and only the arrow is cyan, so Start a Project leads. |

Button labels are a verb plus an object: "Start a Project", "Book a Scoping Call".

### Index list (signature element)

Numbered contents-page list with hairline rules; used for services. Add `data-reveal="rule"` to draw the rules on scroll.

```html
<ol class="index-list" data-reveal="rule">
  <li><a class="index-item" href="/services/web-apps/">
    <span class="index-item__num">02</span>
    <span class="index-item__title">Web Application Development</span>
    <span class="index-item__desc">One-line outcome.</span>
  </a></li>
</ol>
```

### Service index (Services page)

The index list expanded into a ledger: display numeral, serif title whose link covers the whole entry, the one-line outcome, and two hairline facts in the right column (one column on phones, two from 48rem, stacked in columns 9 to 12 from 60rem). Use it instead of a card grid wherever a list of services needs detail.

```html
<ol class="service-index" data-reveal="rule">
  <li class="service-index__item">
    <span class="service-index__num" aria-hidden="true">01</span>
    <div class="service-index__head">
      <h3 class="service-index__title"><a href="/services/product-discovery/">Product Discovery and UX Design</a></h3>
      <p class="service-index__outcome">One-line outcome.</p>
    </div>
    <dl class="service-index__facts">
      <div><dt>Typical deliverables</dt><dd>...</dd></div>
      <div><dt>Security built in</dt><dd>...</dd></div>
    </dl>
  </li>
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

### Points, process line, timeline

- `.points`: an `<ol>` of `<li><h3>..</h3><p>..</p></li>`, auto-numbered 01, 02. Three across on wide screens; body text is ivory. Add `.points--2` for two across from 48rem (four principles on About).
- `.process-line`: an `<ol>` of seven `<li><h3>Stage</h3><p>One line.</p></li>`; vertical rail with nodes on phones, rows of two from 768px and four then three from 960px, with a rail per row; stage 05 is emphasised. Home preview only.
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

### CTA band

`.cta-band > .wrap.cta-band__inner > .cta-band__title (h2) + .cta-band__body (p, .btn-row)`. End every page with it except legal pages and the 404.

### Page hero and breadcrumbs

`.page-hero` with `nav.breadcrumbs[aria-label="Breadcrumb"] > ol > li`, the last item `<span aria-current="page">`. Then one `h1` and a `.lede`. That stacked form is used by Contact, Insights, articles (`.page-hero--article`, h1 at 22ch) and legal pages (`.page-hero--legal`, tighter bottom padding).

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
- Focus: 2px cyan outline on `:focus-visible` everywhere; do not remove it.
- `.visually-hidden`: text for screen readers only.
- `.figure-line`: fine-line SVG figure set on the page with no box or fill (draw a "Fig." header rule and a closing rule inside the SVG) (ivory strokes via `currentColor`, `.fig-strong` for emphasis, secondary lines via `stroke-opacity` in markup). Give the `<svg>` `role="img"` and a `<title>`. Stroke width and label sizes are set in CSS in SVG user units: label `<text>` with `.fig-meta` (header line), `.fig-name` (stage name) or `.fig-sub` (one-line note); do not put `font-size` or `stroke-width` attributes in the markup.
- Reveal on scroll: `data-reveal` (fade and rise) or `data-reveal="rule"` (index list rules draw). Use at most once or twice per page. Content is visible without JS and under reduced motion; only elements below the fold are ever hidden.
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
