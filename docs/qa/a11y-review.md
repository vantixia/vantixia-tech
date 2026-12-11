# Accessibility review: WCAG 2.2 AA (manual source review)

Scope: `index.html`, `services/web-apps/`, `process/`, `engagements/`, `about/`, `faq/`, `contact/`, `insights/` plus one article (`threat-modelling-new-web-app`), `privacy/`, with `css/site.css`, `js/site.js`, `js/contact.js`. Source-only review: no browser or screen reader was run, so rendered-geometry claims are marked "verify". Pages are generated from `partials/header.html`, `partials/footer.html` and `docs/page-template.html`, so shared fixes belong there, not in each page.

Totals: Critical 0, Serious 1, Moderate 4, Minor 16.

## Findings

### Serious

**S1. Form control borders fail 3:1 non-text contrast (1.4.11 Non-text Contrast).**
- `css/site.css:2790` (`.input, .select, .textarea { border: 1px solid var(--rule-strong) }`), token at `css/site.css:92` (`rgba(236,231,221,.3)`).
- Evidence: the border is the only visual boundary of the field (fill `#161512` against page `#0e0d0b` is about 1.1:1). The border composites over the field's own background to about `#565450`, which is roughly 2.4:1 against the fill and about 2.6:1 against the page (hand-calculated; confirm with a contrast tool). Applies to name, email, company, both selects, both textareas.
- Fix: add a dedicated token and use it for form controls only:
  `--rule-input: #7d7a70;` then `.input, .select, .textarea { border: 1px solid var(--rule-input); }` (about 4.2:1 on the field fill, 4.5:1 on the page). Keep `--rule-strong` for decorative rules.
- Resolution: Fixed. Verified in Chromium first: the `--rule-strong` border rendered as `rgb(86,84,79)`, 2.41:1 on the field fill and 2.57:1 on the page. Added `--rule-input: #7d7a70` for `.input`, `.select` and `.textarea`; rendered 4.25:1 on the fill and 4.52:1 on the page. Other states measured: hover (`--stone`) 7.21:1, focus (cyan border plus 2px cyan outline) 10.12:1, error (`--err`) 7.51:1.

### Moderate

**M1. Submit button is `disabled` while it has focus (2.4.3 Focus Order, 2.1.1 Keyboard).**
- `js/contact.js:195-202` (`submitBtn.disabled = busy`, line 198).
- Evidence: a keyboard user who presses Enter/Space on "Send Project Details" has focus on a button that then becomes disabled. Chrome moves focus to the body, so Tab restarts from the top of the page for the 3 s wait plus network time. Only the status region tells them what is happening. `aria-busy` on a button (line 199) has no AT meaning.
- Fix: keep the button focusable. Replace `disabled` with `aria-disabled`; the `if (sending) return;` guard at line 257 already blocks double submits.
  ```js
  submitBtn.setAttribute("aria-disabled", busy ? "true" : "false");
  ```
  CSS: change `.btn:disabled` (line 2920) to also match `.btn[aria-disabled="true"]`. Drop the `aria-busy` lines.
- Resolution: Fixed. Reproduced: after Enter on the button, `document.activeElement` was `BODY` and the button was `disabled`. `setBusy()` now sets `aria-disabled="true"` (removed when done), the `sending` guard blocks repeat submits, `aria-busy` is gone and `.btn[aria-disabled="true"]` shares the dimmed style. Verified: focus stays on the button through the send, extra Enter presses send nothing (one request), and the status reads "Sending your project details. This takes a few seconds." for the whole 3 s minimum-time wait. Covered in `tests/e2e/contact.spec.ts`.

**M2. Sticky contact aside can strand content and focus below the viewport (2.4.7 Focus Visible, 2.4.11 Focus Not Obscured, 1.4.10).**
- `css/site.css:3281-3287` (`.contact-aside { position: sticky; top: calc(var(--header-h) + var(--space-6)) }` at `min-width: 64rem`).
- Evidence: the aside holds four channels plus the six-item checklist (`contact/index.html:254-297`). On a short desktop viewport (for example 1280x720, or any 64rem+ window with large text) it is taller than `100vh - 6.5rem`. A sticky element taller than the viewport shows only its top part until the grid ends, so the lower links (YouTube, X, the checklist) can take keyboard focus while sitting off-screen. Verify at 1280x600.
- Fix: stick only when it fits, or let it scroll internally.
  ```css
  @media (min-width: 64rem) and (min-height: 50rem) { .contact-aside { position: sticky; ... } }
  ```
  or add `max-height: calc(100vh - var(--header-h) - 2 * var(--space-6)); overflow-y: auto;` (no `tabindex` needed, as the aside contains focusable links).
- Resolution: Fixed. Reproduced: the aside rendered 1157 px tall at 1280 px wide, more than the 496 to 796 px available at 600 to 900 px viewport heights, so it never fitted while sticky. Sticky is now limited to `(min-width: 64rem) and (min-height: 84rem)`; verified `position: static` at 600, 720 and 900 px heights and `sticky` at 1400 px, where it fits. The aside is also no longer a `complementary` landmark (see m11).

**M3. Validation feedback is vague and sometimes silent (3.3.1 Error Identification, 3.3.3 Error Suggestion, 4.1.3 Status Messages, 1.3.3 Sensory Characteristics).**
- `js/contact.js:263` and `204-206`; `contact/index.html:227`.
- Evidence: (a) the status text is "Check the highlighted fields." "Highlighted" is a visual cue and no count or names are given; (b) `say()` sets `textContent` to the same string on a second failed submit, and an unchanged live region is not re-announced, so the second attempt is silent apart from focus moving; (c) per-field messages are good and suggestive ("Enter an email address in the format name@company.com.") and are wired with `aria-describedby`, which is correct, but a user with several errors only learns of the others by tabbing.
- Fix: name the fields and force a re-announcement.
  ```js
  function say(text) {
    if (!statusEl) return;
    statusEl.textContent = "";
    window.setTimeout(function () { statusEl.textContent = text; }, 50);
  }
  // in submit: collect bad fields in validate(), then
  say(bad.length + (bad.length === 1 ? " field needs" : " fields need") + " attention: " + bad.map(labelOf).join(", ") + ".");
  ```
  where `labelOf` returns the visible label text. Remove the word "highlighted".
- Resolution: Fixed. Reproduced: the status read "Check the highlighted fields." and was set to the same string again on a repeat failure. `validate()` now returns the failing rules and the status names them, for example "3 fields need attention: Name, Email, What are you building."; `say()` clears the region and sets the text 50 ms later, so a repeated message is announced again (verified: empty immediately after the second submit, text restored after 200 ms). The word "highlighted" is gone.

**M4. List semantics are removed in Safari/VoiceOver on lists styled `list-style: none` (1.3.1 Info and Relationships).**
- CSS: `css/site.css:1205, 1340, 1637, 1748, 1954, 2170, 2215, 2321, 2378, 3097, 3127, 3200, 3228, 3254`. Markup examples: `about/index.html:193` (`ul.cve-list`), `about/index.html:236` (`ol.points`), `process/index.html:119` (`ol.timeline`), `index.html:296` process line, footer `ul`s (`partials/footer.html`), `index.html:440` posts.
- Evidence: WebKit drops list role (and "list, 7 items" announcements) for `list-style: none` unless the list has an explicit role or sits in a `nav`. The nav lists are fine. The CVE list, principle points, process and timeline, footer link lists and post lists lose their grouping and count. Numbers remain as visible text, which limits the damage.
- Fix: add `role="list"` to every `ul`/`ol` whose CSS removes markers and that is not inside a `nav` (partials and templates first, then pages).
- Resolution: Fixed (WebKit behaviour, not testable in Chromium). Added `role="list"` to every marker-less `ul`/`ol` outside a `nav`: `index-list`, `post-list`, `points`, `process-line`, `timeline`, `service-index`, `cve-list`, `post-item__tags`, `checklist`, `contact-social`, the footer Contact list and `site-footer__legal` (in `partials/footer.html`), and the plain lists in the article aside boxes. Nav lists (site nav, footer Services and Company, breadcrumbs, TOC) are left as they are. Verified in the WebKit accessibility snapshot that the contact social list is exposed as `list`.

### Minor

**m1. `role="alert"` plus programmatic focus announces the error twice (4.1.3).** `contact/index.html:232` and `js/contact.js:227-230`. Moving focus to the box already reads it. Fix: drop `role="alert"` from the box (keep `tabindex="-1"` and `focus()`), and give it `aria-labelledby` pointing at its title.
- Resolution: Fixed. The error box no longer has `role="alert"`; it is `role="group"` with `aria-labelledby` pointing at its "Not Sent" title, keeps `tabindex="-1"` and still receives focus. The success box had the same double announcement (`role="status"` plus focus) and got the same treatment; verified the focused success box is exposed as group "Project Details Sent".

**m2. Field errors that appear on blur are not announced (3.3.1, 4.1.3).** `js/contact.js:127-131`. After a first attempt, leaving a field empty shows the message only visually; AT users hear it only on re-entering the field. Fix: route blur-time errors through `say()` with the message, or accept as is (reading via `aria-describedby` on re-entry already works).
- Resolution: Fixed. After a first attempt, a message that appears on blur is also sent to the status region as "Label: message" (not while sending, and the submit handler's own summary replaces it when the blur comes from pressing Send).

**m3. Honeypot container uses `aria-hidden` over a focusable input (4.1.2 hygiene).** `contact/index.html:157-159`. `tabindex="-1"` keeps axe quiet, but the input stays programmatically focusable and exposed to voice control and some AT. Fix: use the `inert` attribute on `.hp-field` (keep the off-screen CSS at `css/site.css:2904`); `inert` removes it from the accessibility tree and from focus. Also confirm that browser autofill (the field has `autocomplete="off"`) cannot fill it, because a filled trap returns a fake "sent" success (`js/contact.js:268-272`) and silently loses a real user's message.
- Resolution: Fixed. `aria-hidden` on `.hp-field` is replaced with `inert`, which removes the trap from focus and the accessibility tree; the off-screen CSS stays. Autofill: the input keeps `autocomplete="off"` and a non-standard name, and inert fields cannot be focused, which autofill relies on; the Playwright honeypot tests still pass.

**m4. Radios and "optional" convention are fine, but project type and timeline carry no required or optional cue (3.3.2 Labels or Instructions).** `contact/index.html:179-201`. They default to "Not sure yet" and can never fail, so this is cosmetic. Fix (optional): add the `field__optional` span to both labels so the "fields marked optional" rule in line 141 is complete.
- Resolution: Fixed. Both selects now carry the `(optional)` cue.

**m5. Hero figure is named twice (1.1.1 hygiene).** `index.html:135-136` and `203`. The `<figure>` is named by a visually hidden caption and the `<svg role="img">` carries a `<title>` with near-identical content, so it is read twice. Fix: drop `aria-labelledby` from the `<figure>` and keep the caption as the figure's visible-to-AT description, or give the SVG `aria-hidden="true"` and keep the figure naming.
- Resolution: Fixed. Removed the visually hidden `figcaption` and the figure's `aria-labelledby`; the SVG `role="img"` with its `<title>` (which already says the attack stage is run by Vantixia Cybersecurity) is now the single name.

**m6. `aria-label` on a `<pre>` with no role (4.1.2).** `insights/threat-modelling-new-web-app/index.html:289`. A `pre` has no role, and ARIA 1.2 prohibits naming a generic element, so the name is often ignored. Fix: `<pre tabindex="0" role="region" aria-label="TypeScript example">` (keep `tabindex="0"` for scroll access).
- Resolution: Fixed. Every `<pre tabindex="0" aria-label>` in the three articles now has `role="region"`.

**m7. Reflow safety net hides real overflow (1.4.10).** `css/site.css:169` (`body { overflow-x: hidden }`) and `460-464` (`.link-out { white-space: nowrap }` from 48rem). Static review found no failing element at 320 px: forms stack below 48rem, buttons go full width below 30rem, wide tables and `pre` scroll inside focusable regions (data table and code are exempt). But `overflow-x: hidden` converts any future overflow into silently clipped content. Verify: at 320 px and at 150% zoom on a 1280 px screen, assert `document.documentElement.scrollWidth <= innerWidth` and read the longest link-out ("Read the full profile on vantixia.in", `index.html:359`). Fix: keep the clip, but add that scrollWidth assertion to the Playwright suite.
- Resolution: Not reproduced as a failure. With the clip lifted, `scrollWidth` equalled `innerWidth` (320) on all nine reviewed pages. The safety net is kept and `tests/e2e/a11y.spec.ts` now asserts `scrollWidth <= innerWidth` at 320 px on every sitemap page, with `overflow-x` lifted first.

**m8. Flat heading outline on the Insights index (1.3.1).** `insights/index.html:167` has a visually hidden `h2` "Articles" followed by sibling `h2`s for each article (line 172 onward). Fix: make the article titles `h3` under the "Articles" `h2`, or delete the hidden `h2` and keep the article titles as `h2`.
- Resolution: Fixed. Removed the visually hidden "Articles" `h2` (and the section label that pointed at it); the article titles stay `h2`.

**m9. Empty top-left cell in the comparison table header (1.3.1).** `engagements/index.html:160` (`<td role="cell"></td>` in `thead`). Screen readers announce an empty column header cell. Fix: `<th scope="col" role="columnheader"><span class="visually-hidden">Topic</span></th>`. The remainder of the table is sound: native `th scope`, plus explicit `role` attributes at lines 156-166, keep table semantics while `display:block` stacks it below 48rem (`css/site.css:2611-2683`); the generated `data-label` text is hidden from AT with `content: attr() / ""`, avoiding duplicates.
- Resolution: Fixed. The empty `td` is now `<th scope="col" role="columnheader"><span class="visually-hidden">Topic</span></th>`.

**m10. Scroll region keeps its tab stop when the table no longer scrolls (2.4.3 noise).** `engagements/index.html:155`, and the same pattern on article tables. Below 48rem the table is stacked and cannot scroll, but `tabindex="0"` still adds a focusable stop. Fix: acceptable as is; optionally set `tabindex` from JS only when `scrollWidth > clientWidth`.
- Resolution: Fixed. `site.js` (`initScrollRegions`) keeps `tabindex="0"` on `.table-scroll` only while it actually scrolls, rechecked on resize. Verified: no tab stop at 360 px (stacked table), `tabindex="0"` at 800 px where the table is 768 px in a 731 px box.

**m11. Landmark noise and unnamed complementary regions (1.3.1, 2.4.1).**
- Every `<section aria-labelledby>` becomes a region landmark: 7 to 10 regions per page (for example `index.html:124-477`). Fix: keep `aria-labelledby` only on sections that users would jump to; plain headings already give structure.
- Unnamed `<aside>` wrapping the TOC: `insights/threat-modelling-new-web-app/index.html:174`, `privacy/index.html:132`. Fix: remove the `aside` wrapper (a `div` is enough; the inner `nav` is already labelled) or add `aria-label`.
- `contact/index.html:254` puts primary content (the checklist) in a `complementary` landmark; consider `div` plus headings.
- Nav labels: "Main", "Breadcrumb", "Question groups" (`faq/index.html:254`), footer "Services" and "Company" (names via `aria-labelledby`), and a list labelled "Legal" (a `ul`, so not a landmark). No duplicate nav names. Good.
- Resolution: Fixed. `aria-labelledby` removed from 118 sections; region landmarks remain only on sections with an id that are jump targets (the six FAQ groups) and the contact form section. TOC `aside` wrappers on the three articles, Privacy, Terms and Security Policy are now `div`s. The contact aside is a `div` (no unnamed or primary-content `complementary`). The article Related and Next asides keep their labels.

**m12. Focus ring depends on `:has()` with no fallback (2.4.7).** `css/site.css:1399-1405` and `3179-3185` set `outline: none` on the link and draw the ring on the parent via `:has(a:focus-visible)`. Browsers without `:has()` get no ring. Fix: wrap the removal in `@supports selector(:has(*))`.
- Resolution: Fixed. Both `outline: none` plus `:has()` ring pairs (`.service-index` and `.post-item`) are wrapped in `@supports selector(:has(*))`, so without `:has()` the link keeps its own ring. `tests/e2e/a11y.spec.ts` checks a ring is visible on the row or the link (run in Chromium and Firefox).

**m13. Skip link stays reachable while the mobile menu is open, and the panel assumes a fixed header height (2.4.3, 2.4.11).** `js/site.js:21` inerts only `main` and the footer; the skip link before the header remains focusable, and Shift+Tab to it closes the menu (line 58-62). `css/site.css:697` positions the panel at `inset: var(--header-h) 0 0 0`, but `--header-h` is only a `min-height` (line 500); if the header grows (long text zoom, brand wrap at 320 px) the panel overlaps its bottom edge. Fix: add the skip link to `outside` (inert it while open), and set the panel `top` from the measured header height (`header.offsetHeight` into a CSS variable on open).
- Resolution: Fixed. Measured the header at 73 px at 320 px wide against `--header-h` 72 px. The skip link is now inerted with `main` and the footer while the menu is open, and `setOpen()` writes the measured `header.offsetHeight` into `--nav-top`, which the panel uses for its top (verified 73 px, panel top 73 px).

**m14. Section numbers read inside headings (1.3.1 clarity).** `privacy/index.html:164-245` (`<h2><span class="prose__num">01</span> Information We Collect</h2>`). Screen readers say "01 Information We Collect", and the TOC links lack the numbers, so the mismatch is mild. Fix: `aria-hidden="true"` on the number span.
- Resolution: Fixed. `aria-hidden="true"` on every `.prose__num` span (Privacy, Terms, Security Policy).

**m15. Article byline items may run together (1.3.1).** `insights/threat-modelling-new-web-app/index.html:164-168` has three `<span>`s with no text separators. Unless CSS inserts separators as generated content, a screen reader joins "By Rajnish Kumar, Founder and Lead Security Consultant 10 December 2026 8 min read". Verify; fix with real separators or a `ul`.
- Resolution: Fixed. Reproduced: the byline spans have no CSS separators (`::before` and `::after` are `none`). Added visually hidden ", " separators inside the first two spans on all three articles.

**m16. External links are not identified to AT.** `.link-out` (`css/site.css:454-481`) adds a decorative arrow with an empty alt (`content: "\2197" / ""`), which is correct for the arrow, and no `target="_blank"` is used anywhere, so no "opens in new tab" announcement is owed (G200/G201 not triggered). Advisory only: AT users get no hint that `vantixia.in`, `cal.com`, LinkedIn, X and YouTube leave the site. Optional fix: append `<span class="visually-hidden"> (external site)</span>`.
- Resolution: Fixed. The decorative arrow's alternative text is now " (external site)" (`content: "\2197" / " (external site)"`), so every `.link-out` is announced as external. Verified accessible names in Chromium, Firefox and WebKit, for example "Book a scoping call on cal.com (external site)".

## Verified as passing (source evidence)

- Language: `lang="en-GB"` on all 34 HTML files (3.1.1).
- Landmarks: one `banner` (`header` is a direct child of `body`), one `main#main`, one `contentinfo`. Header `<header class="section-head">` elements sit inside `main`, so they are not banners. Skip link first in DOM, targets `#main` (2.4.1).
- Heading outlines: exactly one `h1` per page, no skipped levels on the nine reviewed page types (`index`, `web-apps`, `process`, `engagements`, `about`, `faq`, `contact`, `insights`, article, `privacy`), apart from m8. The founder block uses a visually hidden `h3` "Published CVEs" under the founder `h2`, which is fine.
- Contact form labels: every control has a visible, programmatically associated `label`; `required` is exposed natively (`novalidate` does not remove it); radios sit in `fieldset`/`legend` (`contact/index.html:204-210`); the two selects have labels; `aria-describedby` wiring is correct (`name-error`, `email-error`, `building-hint building-error`); `aria-invalid` is set and cleared (`js/contact.js:102-111`); the error "!" icon is not colour-only (`css/site.css:2884`) (1.3.1, 3.3.2, 4.1.2, 1.4.1).
- Autocomplete tokens: `name`, `email`, `organization` (1.3.5).
- Error and success focus: errors focus the first invalid field, send failures focus the error box, success focuses the success box, and "Send another enquiry" returns focus to Name (2.4.3, 3.3.1). Entered data is kept after a failed send and prefilled into the mailto fallback (3.3.7).
- Status region: `role="status" aria-live="polite"` exists in the DOM before it is populated (`contact/index.html:227`), the correct pattern (4.1.3).
- 3 s minimum-time behaviour: feedback is immediate ("Sending your project details." and the button label changes to "Sending"), nothing times out, and no user data is lost, so there is no timing barrier (2.2.1 n/a). The only problem is the button being disabled (M1).
- Target size (2.5.8, 2.5.5 met in practice): `.btn` 3.25rem, `.btn--small`, `.btn--text`, `.nav-link`, `.nav-toggle`, `.choice` (whole label is the target), footer links, breadcrumbs on phones are all at or above 2.75rem (44 px); the native radio itself is 18 px but its 44 px label is clickable.
- FAQ: native `details/summary`, full-width padded summary (more than 44 px), visible focus ring, decorative +/- drawn in CSS, answers hidden when closed (4.1.2, 2.5.8). Advisory: questions are not headings, so heading navigation will not list them; this is the usual trade-off with native disclosures.
- Mobile menu: button with `aria-expanded` and `aria-controls`, `main` and footer made `inert` while open, Escape closes and returns focus to the toggle, resize to desktop resets it, and without JavaScript the full nav is visible (2.1.2 no trap, 2.4.3, 4.1.2). Accessible name "Menu" matches the visible text (2.5.3); brand link `aria-label="Vantixia Technologies home"` contains the visible text.
- Sticky header: `scroll-padding-top: calc(var(--header-h) + 1rem)` (`css/site.css:149`) keeps focused and anchor targets clear of the 4.5rem sticky header; the header is not sticky without JS on narrow widths (2.4.11 met, subject to the m13 caveat).
- Timeline: the process page is a real `ol` of `li` with `h3` and `dl` per stage, visible "01"-style numbers (`process/index.html:119-197`) (1.3.1).
- Founder CVE list: a real list of links whose text is the CVE ID plus a descriptive title; no generic link text. A site-wide search for "click here", "read more" and "learn more" found none; the closest generic phrases ("Read all questions", "Read all insights", "See all eight services") are self-describing (2.4.4).
- SVGs: the hero figure is the only inline SVG (`index.html:136`), informative with `role="img"` and a `<title>`; all other icons are CSS pseudo-elements, and `.nav-toggle__icon` is `aria-hidden` (1.1.1).
- Text spacing (1.4.12): no fixed heights or line clamps on text containers (the only fixed heights are 1px rules, icons and the visually hidden class), so the spacing overrides will not clip.
- Motion (2.3.3, 2.2.2): the global `prefers-reduced-motion: reduce` rule (`css/site.css:3439-3448`) and the `no-preference` guards on smooth scroll, hero draw-in and reveal. The reveal effect only hides decorative rules, never text (`css/site.css:3408-3436`). Nothing auto-moves for more than 5 s.
- Redundant entry (3.3.7), consistent help (3.2.6: email and call link in every footer), no drag operations (2.5.7), no authentication (3.3.8).

## Suggested order of work

1. S1 (token and one CSS rule).
2. M1 and M3 (both in `js/contact.js`, one sitting).
3. M2 (one media query).
4. M4 (add `role="list"` in the partials and `docs/page-template.html`, then regenerate pages).
5. Minor items by file: contact page (m1, m3, m4), article and engagements markup (m6, m9), then templates (m11, m13).
6. Add the scrollWidth check (m7) and a Firefox plus Safari focus-ring check (m12) to the Playwright run.
