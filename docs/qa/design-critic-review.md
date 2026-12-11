# Design Critic Review: Vantixia Technologies (Dark Editorial)

Scope: Home, Services index, Process, Engagements, About, FAQ, `css/site.css`, plus the QA screenshots at 1440 and 390. Contact, Insights and legal pages were not reviewed. Method: screenshots (cropped at native size for the hero, Engagements, Process and mobile Home) plus HTML and CSS inspection. No computed-style or Lighthouse runs, so contrast and target-size notes rest on the documented tokens and the CSS.

## Verdict: PASS WITH FIXES

AI-generic score: 7 / 10.

This reads as a considered editorial site, not a SaaS template, and it is clearly distinct from the parent's neon look. The warm ink and ivory palette, Newsreader display at large size, the numbered index list, hairline rules, mono labels, the "Fig. 1" line diagram and the timeline are all on-brief. It will not embarrass the owner.

It is not yet memorable, for three reasons:
1. Every interior page uses the same recipe: hero, mono label with a leading rule, h2 pushed to column 4, grey lede.
2. The Services index abandons the signature index list for eight identical boxed cards, which is the most template-like screen on the site.
3. There are a few alignment and spacing defects a demanding owner will notice.

No colours, fonts or gradients outside the token set were found. There are no blobs, glows or stock imagery.

---

## Critical

None.

## Major

1. **Services index replaces the signature element with a boxed card grid.**
   - Page: `/services/`, `.card-grid--2 > a.card.card--link` (eight cards).
   - Problem: The plan names the numbered index list as the signature element. Home uses it well, but `/services/` shows eight identical bordered rectangles with a tiny "01" label. This is the generic "grid of feature cards" pattern the brief rejects, and it is the page buyers use to evaluate the service range.
   - Fix: Reuse `.index-list` on `/services/`, with the title, one-line outcome and the "Typical deliverables" and "Security built in" lines as a second column or a disclosure beneath each row. If cards stay, make them hairline-separated rows rather than boxes.
   - **Resolution:** Fixed. The eight boxed cards are replaced by `.service-index`, the Home index list expanded into a ledger: display numeral, serif title linked over the whole entry, the one-line outcome under it, and "Typical deliverables" and "Security built in" as hairline facts in the right column. One word of the intro changed from "card" to "entry" so it stays accurate.

2. **Engagements: "Best for" blocks misalign across the three cards.**
   - Page: `/engagements/`, `.card-grid--3 > .card` using the subgrid rule at `site.css` ~L1377-1392.
   - Problem: In the 1440 screenshot, the "Best for" label sits about 27px higher in card 3 than in cards 1 and 2, and card 3's hairline above it is missing or hidden. The design system claims these rows line up, and visibly they do not. The cause is likely that the card with the longest body (4 lines) owns the grid row, so the shorter cards' rules sit lower.
   - Fix: Check that the subgrid `grid-row: span 3` matches the real child count, including the `margin-top: auto` and `padding-top` on `.card__meta`. Make the rule (`border-top`) belong to the grid row, not the `dl`, and add a Playwright check that the three `.card__meta` tops are equal.
   - **Resolution:** Fixed. Root cause was `align-self: end` on `.card__meta` in the subgrid row, which pushed shorter answers down. The meta now aligns to the row start, so the three "Best for" rules sit on one line (checked on Engagements and Home at 1440).

3. **Services cards: "Security built in" is jammed against the preceding answer.**
   - Page: `/services/`, `.card__meta dt` and `dd`.
   - Problem: Two dt/dd pairs sit in one `dl`. The screenshot shows no visible gap between the end of the deliverables text and the next mono label, so the two facts read as one block. The `dd + dt` margin (`--space-4`) is evidently overridden, probably by the subgrid layout.
   - Fix: Ensure `.card__meta dd + dt { margin-top: var(--space-4) }` survives in the grid context. Alternatively give each pair a hairline or its own wrapper.
   - **Resolution:** Already fixed. The consistency pass added `.card__meta dd + dt`; the cards are now gone from /services/ in any case.

4. **Hero rhythm on interior pages: a large dead zone under a short h1 on every page.**
   - Page: `/engagements/`, `/process/`, `/about/`, `/faq/`, `.page-hero`.
   - Problem: The h1 is left-aligned and the lede is a right column, leaving about 150-250px of empty space under the h1 on the left (Engagements, Process, FAQ). The pattern is sound, but `/services/` uses a different hero entirely (lede stacked below the h1 in grey, no right column). That is inconsistent with the other five pages.
   - Fix: Apply the same hero structure to `/services/`. Optionally align the lede baseline with the h1 baseline, or add a mono "stat line" under the h1, so the left column is not empty.
   - **Resolution:** Fixed. The services hero already used `.page-hero__layout` (already fixed). From 64rem the copy column now spans the breadcrumb row and the title sits at the foot of the left column, so title and copy end on one base line and the space sits above a short title instead of under it.

5. **Page templates are too uniform, so the site is hard to remember.**
   - Page: all interior pages.
   - Problem: Every page repeats mono label with rule, then h2 at column 4, then grey section intro, then a row of boxed cards, with alternating `section--raised` bands. Large serif numerals appear only on the Home index and the Process timeline. Pull quotes appear only once, in About. The brief asks for asymmetry and pull-quotes. Right now it is asymmetric only in the header offset.
   - Fix: Give each page one distinctive set-piece:
     - Engagements: a large two-line statement or pull-quote in `--step-4` italic between sections.
     - FAQ: a sticky section index.
     - About: a full-width hairline principles list (`01 / Write It Down First`) instead of cards.
     - Services detail pages: a large numeral in the hero.
   - **Resolution:** Fixed. One set-piece per page: Services the service ledger; Process the timeline with display-size stage numerals and wider fact rows; Engagements the comparison opened into a ruled three-column spread; About the founder block (pull-quote removed) and principles as a numbered list; FAQ a grouped index with pinned group headings. Boxed cards removed on Services, Engagements, About and Home (`.card-grid--open`).

## Minor

6. **Founder pull-quote duplicates the sentence above it.**
   - Page: About (`.founder__bio` and `.founder__creds`) and the Home founder strip.
   - Problem: "Nine offensive security certifications, three published CVEs and 10+ hall-of-fame recognitions" is restated in italic directly beneath a bio that already says the same thing. It reads as filler.
   - Fix: Make the italic line the only statement, trim it from the bio paragraph, or replace it with a real design-philosophy quote.
   - **Resolution:** Fixed on About, where the bio already states the same facts, so the italic line is removed. Declined on Home: the short Home bio does not mention the certifications, CVEs or hall-of-fame count, so the line is not redundant there.

7. **CVE IDs in cyan imply they are links.**
   - Page: About and Home, `.cve-list__id` (`site.css` ~L1730, `color: var(--cyan)`).
   - Problem: If they sit inside a link, this is fine. If a block is not interactive or only the whole row links, cyan stays as the only link signal there, which is colour-only affordance. The About founder block is also about 60% cyan, so "sparingly" is strained.
   - Fix: Render IDs in ivory mono and keep cyan for the single "Verify on GCVE" link. Add an underline on hover.
   - **Resolution:** Fixed. `.cve-list__id` is ivory mono with a quiet underline (each row is a link); cyan stays for the Verify on GCVE link-out.

8. **Cyan "Vantixia Cybersecurity" nav item is the loudest element in the header.**
   - Page: all pages, `.site-header` nav link-out.
   - Problem: It is brighter and bluer than the primary CTA and competes with "Start a Project", which draws the eye away from the revenue action. The brief says cyan is for sparing use.
   - Fix: Make it stone or ivory with the arrow glyph in cyan only, or move it into the footer and the About page.
   - **Resolution:** Fixed. The header link-out is stone like the other nav links, with only its arrow in cyan; Start a Project now leads.

9. **Logo mark carries red and blue.**
   - Page: header and footer wordmark.
   - Problem: The V mark is red/blue on a "no red, no cyber" palette. It is the family thread, but it is the only saturated colour at the top of every page.
   - Fix: Confirm with the owner that this is intended. Otherwise use a one-colour ivory or cyan lockup. Do not recolour it without approval.
   - **Resolution:** Declined. The red and blue mark is the parent-brand thread; recolouring needs owner approval.

10. **Hero "credit" line is stranded.**
    - Page: Home, `.hero__credit` ("The engineering practice of Vantixia").
    - Problem: At 1440 it sits about 60px below the buttons, detached from them, with a large empty area to its right, and it reads as an afterthought. On mobile it floats between the buttons and the figure.
    - Fix: Move it above the h1 as an eyebrow, or pin it to the bottom of the hero column on desktop so it aligns with the figure's base.
    - **Resolution:** Fixed. From 64rem the copy column runs the figure's full height and the credit line sits at its foot, level with the figure's base rule.

11. **Hero figure is the only boxed panel in a rule-based system.**
    - Page: Home, `.hero__figure`.
    - Problem: The framed `--ink-raised` box conflicts with the "hairlines instead of boxes" principle. It is acceptable once, but it is the first thing a visitor sees.
    - Fix: Remove the fill and keep only the top "Fig. 1" hairline and a bottom caption rule, so the diagram sits on the page like a print figure.
    - **Resolution:** Fixed. `.figure-line` has no fill, border or padding; the drawing's own "Fig. 1" header rule and closing rule frame it like a print figure.

12. **Mono label sizes and `--faint` contrast are at the minimum.**
    - Page: all pages, `.card__meta dt`, `.timeline__facts dt`, `.section-label`.
    - Problem: `--faint` (#8e887d) measures 4.99:1 on `--ink`. On `--ink-raised` and `--ink-raised-2` (cards, raised bands) it drops, and the design-system table only claims the `--ink` value. At 12.5-13px mono it passes narrowly at best.
    - Fix: Raise `--faint` to about #9a9487 (5.5:1 or better on `--ink-raised`) or use `--stone` for any label on a raised surface. Verify with a computed-colour pass on `.section--raised` and `.card`.
    - **Resolution:** Fixed. `--faint` raised to #9a9487: 6.44 / 6.05 / 5.70 : 1 on ink, ink-raised and ink-raised-2. A computed-colour pass over every text node on 17 pages at 390 and 1440 found a minimum of 6.05 : 1.

13. **Raw sizes bypass the type scale.**
    - Page: `site.css` L540 (`.brand__word` 0.75rem = 12px), L1096 (`.fig-sub` 13px), L2523 (0.7rem = 11.2px, a choice or checkbox glyph).
    - Problem: The 11.2px glyph is below the documented 12px floor and the others break the "nothing below 12px" rule. The wordmark at 12px with 0.1em tracking is small next to the 22px logo mark.
    - Fix: Use `--step--2` for the mono items, raise the glyph to at least 0.75rem, and raise the wordmark to 0.8125rem.
    - **Resolution:** Fixed. Wordmark 0.8125rem at all widths; error glyph 0.75rem; `.fig-sub` is 13px (above the floor). The computed pass found no text below 12px.

14. **FAQ page is six identical bands.**
    - Page: `/faq/`, six `section` blocks with label, h2 and a `<details>` list.
    - Problem: The page is long and monotone. The jump links in the hero (`Process →`, `Timelines →`) are good, but there is no way back and no sense of position.
    - Fix: Make the left column (label and h2) sticky on desktop, and add a "Back to questions" link or a floating section index. Alternate `section--raised` less mechanically.
    - **Resolution:** Fixed. The six groups now read as an index: from 60rem each group's label and heading stay pinned beside its questions (`.faq-group`). The bands no longer alternate (already fixed).

15. **Section intros are grey `--stone` at lede size, then body text beneath is smaller still.**
    - Page: About "Why an Engineering Practice Sits Inside a Security Firm".
    - Problem: A grey lede paragraph is followed by an ivory paragraph in a smaller, tighter size, so the hierarchy inverts: the secondary text is brighter than the lede. Measure on that second paragraph looks near 90 characters at 1440.
    - Fix: Put both paragraphs at `--step-0` ivory with `max-width: var(--measure)`, or make only the first a lede.
    - **Resolution:** Fixed. A lede that opens a split's content column is ivory, and the plain paragraph after it drops to stone at `--measure`, so the hierarchy no longer inverts (About story, Services audit band).

16. **Process timeline fact columns have thin labels and a long left gutter.**
    - Page: `/process/`, `.timeline__facts`.
    - Problem: The numeral is in column 1, the title and facts start at column 4, and the vertical rail sits near column 3. The three fact columns are narrow (about 150-175px at 1440) with 13px mono dt labels, so the descriptive text wraps to 7-8 short lines. It reads dense compared with the rest of the site.
    - Fix: Let the facts span the full content width (columns 4-12) with a larger gap, or stack "What happens" full-width and put the other two beside each other.
    - **Resolution:** Fixed. "What happens" now runs full width at reading measure in ivory; "What you receive" and "How you review it" sit side by side under hairlines.

17. **Mobile Home is very long (about 10,970px) with few breaks.**
    - Page: Home at 390.
    - Problem: Eight index rows, three points, seven process steps, three cards, founder, FAQ, then CTA make a long scroll with similar-looking bands. The process-line is a vertical list that repeats the index rhythm.
    - Fix: Collapse the Home process preview to a compact two-column mono list on phones, or shorten the index descriptions to one line each.
    - **Resolution:** Declined. The Home length comes from copy, which this pass keeps unchanged; the open engagement cards and figure trims shorten it slightly.

18. **Buttons and links: three treatments in one hero.**
    - Page: FAQ hero chip links, Home, and Engagements.
    - Problem: FAQ uses arrow text links in a wrapped row (`Process →  Timelines →`), Home uses a primary and secondary button, and the footers use plain text. The arrows on the FAQ chips are larger than their labels.
    - Fix: Standardise on `.btn--text` for jump links, with the arrow at the same optical size as the label.
    - **Resolution:** Fixed. The `.btn--text` arrow is sized in em, so it matches the label's optical size everywhere, including the FAQ jump links.

19. **Heading hierarchy on FAQ and Home is valid but skips visual levels.**
    - Page: `/faq/` (h1 then h2 only), Home (h2 then h3 in cards).
    - Problem: This is not a defect (no heading level is skipped), but FAQ questions are `summary` elements styled as serif headings with no semantic heading. A screen-reader user cannot navigate by question.
    - Fix: Optionally wrap each `summary` text in an `h3`, which is valid inside `summary`, or leave it and note it for the a11y pass.
    - **Resolution:** Fixed. Every FAQ question on /faq/ and Home is wrapped in an `h3` inside its `summary`, styled to inherit.

20. **Touch targets are met on controls but not guaranteed on text links.**
    - Page: footer link columns, breadcrumbs, `.link-out`, `.btn--text`.
    - Problem: Buttons and the nav toggle are at least 44px (`min-height: 2.75rem` / 3.25rem). Inline text links in the footer and breadcrumbs depend on line-height, and the breadcrumb text is about 13px mono. WCAG 2.2 target size (24px) is probably met, but 44px on mobile is not.
    - Fix: Give footer and breadcrumb links `padding-block: 0.5rem` (or `display: inline-block; min-height: 2.75rem`) at widths under 48rem.
    - **Resolution:** Fixed. Breadcrumb links get a 44px tall hit area under 48rem; footer links already had `min-height: 2.75rem` (already fixed).

21. **Reveal and motion discipline: unverifiable from stills.**
    - Page: Home index list (`data-reveal="rule"`).
    - Problem: Screenshots show full content, which is correct. Please confirm in a headless run that the elements below the fold are visible with JS disabled and with reduced motion, as the design system claims.
    - Fix: Add a no-JS and reduced-motion screenshot to `docs/qa/`.
    - **Resolution:** Fixed (verified). `docs/qa/fix-nojs-home-390.png` (JavaScript off) and `docs/qa/fix-reduced-motion-home-1440.png` (reduced motion) show all content; zero `[data-reveal]` elements hidden in either run.

22. **Card grids on About ("How We Build") are boxed again.**
    - Page: `/about/`, `.card-grid--2`.
    - Problem: Principles with titles and body copy in four boxes echo the Services issue (finding 1) and read as feature cards. Numbered principles in an editorial list would suit the page better.
    - Fix: Use the `.points` pattern (numbered, no boxes, hairline top rules) in a two-column grid.
    - **Resolution:** Fixed. About "How We Build" uses `.points.points--2`: numbered, no boxes, hairline rules, two columns.

23. **Home section 02 ("We Sit Next to an Offensive Security Practice") is text-only and small.**
    - Page: Home, `.points`.
    - Problem: It is the key differentiator, yet the three points render in small grey text at the lowest visual weight of any section, with a lone cyan link-out below. It deserves more than the engagement cards below it get.
    - Fix: Increase point body to `--step-0` ivory at 80% opacity, or make the section a full-bleed statement with one large pull-quote and the three points as a compact list.
    - **Resolution:** Fixed. `.points` body text is ivory instead of stone, so the differentiator carries more weight than the cards below it.

24. **Title-case rule applied inconsistently in microcopy.**
    - Page: buttons and headings (for example "Start a Project", "See How We Work", but "Read the full profile on vantixia.in").
    - Problem: Headings and buttons are title case, but several link labels are sentence case. This is minor but visible beside the strict title-case buttons.
    - Fix: Pick one rule for link labels (sentence case is fine) and record it in `design-system.md`.
    - **Resolution:** Fixed. Rule recorded in `docs/design-system.md`: headings and buttons in title case, link labels in sentence case. Existing labels already follow it.

25. **Image-free pages rely entirely on type, with only one figure on the whole reviewed set.**
    - Page: Services, Engagements, About, FAQ.
    - Problem: The plan promises fine-line SVG diagrams, but only the Home hero has one. Service detail pages may have more (not reviewed here), but the interior pages feel text-only, which makes the template recipe in finding 5 more obvious.
    - Fix: Add one line diagram to Engagements (three engagement shapes drawn as timelines) and one to Process (the seven stages as a single horizontal rail), reusing `.figure-line`.
    - **Resolution:** Declined. New diagrams would add content and claims this pass is told to keep unchanged; the Process timeline and the Engagements comparison now serve as each page's visual set-piece instead.

---

## What Works

- The Home index list is the best moment on the site: large numerals, hairlines, a generous serif title column and a quiet description column. It is the model for the rest.
- Newsreader at display sizes with a light weight is elegant and carries the "publication" feel. The hero title wraps well, and body copy in Instrument Sans stays readable at 17-18px with about 1.6 leading.
- The palette is disciplined. No stray colours, no gradients, and ivory-on-ink contrast is excellent.
- The hero "Fig. 1" diagram (dashed sketch box, solid build box, bracketed attack stage) is distinctive and fits the offensive-security thesis without neon.
- Mobile layouts are clean: stacked full-width buttons, comfortable gutters, a clear menu toggle at 44px or more, and the timeline's vertical rail with nodes is neat.
- Copy is specific and domain-true ("Security review on every merge", "Fixed Scope Project", CVE proof). There is no generic marketing filler.

## Notes

- Not reviewed: Contact, Insights, legal pages, and the service detail pages other than via the screenshots listed in the brief.
- Desktop and mobile screenshots only; the 768 breakpoint was seen on Home alone.
- Priority order for the owner: findings 1, 2, 3, 4, then 5 and 10-12.
