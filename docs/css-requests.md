# CSS Requests

Requests from page builders for the owner of `css/site.css`. Pages use the nearest existing class until a request is added.

## From the Services pages (`services/**`)

### 1. Spacing between repeated `dt`/`dd` pairs in `.card__meta`

**DONE:** `.card__meta dd + dt` added with `--space-4` (a little more than asked, so the second term reads as a new group).

`services/index.html` cards use one `<dl class="card__meta">` with two pairs ("Typical deliverables", "Security built in"). The second `dt` sits directly under the first `dd` with no gap.

```css
.card__meta dd + dt {
  margin-top: var(--space-3);
}
```

### 2. Optional: standalone stack list

**DONE:** `.facts` added (hairline per fact, ivory `--step-0` text, two columns from 48rem, three for three or five facts); all eight service pages switched over. `.timeline__facts` is unchanged apart from `--step-0` text.

Service pages show "Typical Stack, Chosen per Project" with `<dl class="timeline__facts">` (`div > dt + dd`), reused outside `.timeline`. It renders well. If you prefer a non-timeline name, alias it, for example:

```css
.facts { /* same rules as .timeline__facts, including the 3-column grid at 60rem */ }
```

The pages switch over once the class exists.

## From the Engagements page (`engagements/`)

### 3. Narrower sticky row header in `.compare` on small screens

**DONE:** below 48rem the table now stacks (row header as title, each cell labelled from `data-label`, explicit ARIA roles keep table semantics), so nothing scrolls or squeezes; 48 to 64rem keeps the scroll with a 9rem row header.

At 390px the sticky `tbody th` (`width: 13rem`) takes over half the viewport, so each data column scrolls past in a narrow strip of about 8 characters per line. Suggest a narrower row header below 48rem:

```css
@media (max-width: 47.99rem) {
  .compare tbody th {
    width: 7.5rem;
    min-width: 7.5rem;
    padding-inline: var(--space-3);
  }
}
```

## From Contact, Insights and Legal (`contact/`, `insights/**`, `privacy/`, `terms/`, `security-policy/`)

### 4. HIGH PRIORITY: articles overflow sideways on phones

**DONE:** `.article-layout > * { min-width: 0 }`. A second cause also fixed: the phone rule that stacks `.compare` set `.table-scroll { overflow: visible }` for every table; it is now scoped to `.table-scroll:has(> .compare)`, so article tables scroll inside their box again. All three articles measure 390px wide at 390.

At 390px the three article pages are 719 to 794px wide. `.article-layout` is a grid at every width, and its children keep `min-width: auto`, so a `pre` (white-space: pre) stretches the body column past the viewport. Legal pages use the same layout but have no `pre`, so they are fine today.

```css
.article-layout > * {
  min-width: 0;
}
```

### 5. Safety net for the `hidden` attribute

**DONE:** `[hidden] { display: none !important; }` near the end of `site.css`.

`.form { display: grid }` overrides `hidden` on the form element. The contact page works around it by toggling a plain wrapper (`[data-contact-form-wrap]`), but a global rule would stop the same trap elsewhere:

```css
[hidden] {
  display: none !important;
}
```

### 6. Insights listing (`/insights/`)

**DONE:** stretched ivory title link with the focus ring on the row, mono date at every width, `.post-item__meta` and `.post-item__tags` (hairline chips, no bullets) as asked.

Markup: `ol.index-list.post-list > li > article.index-item.post-item` holding `p.index-item__num.post-item__date > time`, `h2.index-item__title.post-item__title > a.post-item__link`, and `div.index-item__desc.post-item__body` (`p` description, `p.post-item__meta` reading time, `ul.post-item__tags`). Today the title renders as a cyan underlined link, the date takes the large display face from 60rem, and the tags show as a bulleted list.

- `.post-item__link`: ivory-bright, no underline, and a stretched hit area (`::after { content: ""; position: absolute; inset: 0; }`) so the whole row is clickable like other `.index-item`s; keep a visible focus ring on the row.
- `.post-item__date`: keep the mono label style at every width (do not switch to the display face at 60rem); all three dates are the same, so it should read as metadata.
- `.post-item__meta`: mono `--step--2`, `--faint`, small top margin.
- `.post-item__tags`: no bullets, inline wrap with a gap, mono `--step--2`, `--stone`, hairline border per tag is optional.
- `.post-feed` ("Subscribe with RSS") is a `.link-out` in `.section-foot`; fine as is.

### 7. Lists that need their own markers

**DONE:** `ul.checklist` (hollow 0.8rem square in `--stone`, works inside `.prose` and `.aside-box`) and `.contact-social` (inline row).

- `ul.checklist` (article "Pre-release Checklist" inside `.prose`, and the "What to Send Us" box on Contact inside `.aside-box > .prose`): a hollow square marker (for example `li::before` 0.8rem square, 1px `--stone` border) instead of a bullet; the contact copy currently shows no marker at all inside the aside box.
- `ul.contact-social` (Contact, inside `.facts dd`): no bullets, inline row with `--space-4` gap.

### 8. Contact page (`contact/`)

**DONE:** all items, plus one extra: `.section-head.contact-form__head` stays one column from 60rem (it was taking the 12-column offset inside the form column, which indented the heading). `.contact-aside` is sticky from 64rem.

Structure: `.split.split--wide-left.contact-layout` with `.contact-form` (header, fallback notice, `[data-contact-form-wrap] > form`, success notice) and `aside.contact-aside` (`h2.card__title.contact-aside__title`, `dl.facts.contact-channels`, `.aside-box.contact-checklist`).

- `.contact-channels.facts`: one column inside the aside at every width (it currently goes to two columns at 48rem in a narrow column).
- `.contact-aside`: vertical rhythm, for example `display: grid; gap: var(--space-7)`; on wide screens it could be sticky like the article TOC.
- `.choice-group__row`: radios side by side from 48rem (`display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-6)`).
- `.textarea--short`: `min-height: 6rem`.
- `.form__status` (aria-live line beside the submit button): `--step--1`, `--stone`; empty state collapses.
- `.form__privacy`: small print under the actions, `--step--1`, `--faint` is too dim for a sentence, so `--stone`.
- `.contact-fallback` and the success notice: `.btn-row` inside `.notice` needs `margin-top: var(--space-5)`; paragraphs inside a notice need a small gap (`.notice p + p`).
- `.contact-checklist__foot`: top margin and `--stone`.

### 9. Article pages (`insights/<slug>/`)

**DONE:** h1 at 22ch, `.prose__note`, `.article-related`; the `pre` focus outline sits 2px outside the block and is not clipped.

- `.page-hero--article h1`: allow a wider measure (about 22ch); titles such as "What a Pre-release Security Review Actually Checks" wrap to four lines at 18ch.
- `.prose__note`: the italic disclaimer under "A Worked Example" (`p.prose__note`): `--stone`, italic, `--step--1`.
- `.article-related` (the Related Services `.aside-box` after the prose): `margin-top: var(--space-8)`, max-width `var(--measure)`.
- `.prose pre[tabindex]`: code blocks are focusable for keyboard scrolling; the default cyan focus outline is fine, just confirm it is not clipped.

### 10. Legal pages (`privacy/`, `terms/`, `security-policy/`)

**DONE:** `.prose__num` on its own line above the heading, `.prose--legal h2` at `--step-2`, tighter `.page-hero--legal` bottom padding.

Same `.article-layout` as articles, with `.legal-layout` on the wrapper and `.prose.prose--legal` on the body.

- `.prose__num` (clause number inside each legal `h2`, for example `<span class="prose__num">01</span> Information We Collect`): mono `--step--2`, `--faint`, on its own line above the heading text or inline with a gap.
- `.prose--legal h2`: smaller than article h2s (about `--step-2`) so fifteen clauses do not read as fifteen chapter openers.
- `.page-hero--legal`: optional tighter bottom padding; the hero holds only the title, a lede and "Effective date: to be confirmed".
