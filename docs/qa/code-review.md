# Code Review: tech.vantixia.in Static Site

Date: 2026-12-11. Scope: public pages, `js/`, `css/site.css`, `scripts/`, `.github/workflows/deploy.yml`, and the facts mirrored from the parent site (`F:\GIT FOLDERS\cyberxield`, read-only). Severity: H high, M medium, L low. Each item ends with its resolution.

Verification after the fixes: `npm run sync` (23 pages, 0 out of date), `npm run lint` (23 pages, 47 public files, 0 problems), `npm run build` (passes; 92 TODO(rajnish) notes listed in the log). Playwright smoke in Chromium on Home, About, Contact and FAQ at 1440 and 390 wide: 0 console errors, no horizontal overflow, one h1 per page, seven CVEs on Home and About. Contact with api.emailjs.com intercepted to return 500 and emoji, accented text, a lone surrogate and an over-long message in the form: the error box shows, one request is made, the mailto link starts `mailto:info@vantixia.in?`, uses `%0D%0A` line breaks, decodes cleanly and its encoded body is 1795 characters. The only console errors in that run are the two expected ones (the 500 resource load and the status-only "send failed" log).

## High

### H1 Founder CVE count no longer mirrors the parent
The parent site changed on 2026-12-10 from three to seven published CVEs ("has published seven CVEs", "Seven published CVEs", "Nine offensive security certifications, seven published CVEs and 10+ hall-of-fame recognitions.") and now has seven write-ups under `research/`. Our Home founder strip, About founder block and the Secure Code Review service page still said three, breaking the hard rule to reuse founder wording exactly.

Resolution: Fixed. Home creds line, About bio and the Secure Code Review intro now use the parent's current wording ("seven"). Home and About list all seven CVEs with the exact H1 titles of the parent research pages (text after "CVE-ID: ") linking to `https://vantixia.in/research/<folder>/`. The list uses a new compact two-column `.cve-list--compact` under the founder text (`.founder--stacked`) so the strip stays balanced at desktop and stacks on phones. No JSON-LD carried the count, so none needed changing. `vantixia-info/parent-brand-notes.md` section 2 records the change date, the new verbatim lines, all seven CVEs (rail details and research titles) and a parent inconsistency: the parent Home credibility strip still shows "3", which we do not use. `docs/site-plan.md` and `vantixia-info/site.ts` drafts updated to match.

## Medium

### M1 `js/contact.js` mailto fallback can throw
The body was cut with `slice()` before `encodeURIComponent`, which can split a surrogate pair and throw `URIError`, leaving the error box hidden; the 1800 cap was also measured on raw rather than encoded length.

Resolution: Fixed. The body is encoded with CRLF (`%0D%0A`) line breaks, lone surrogates are replaced with U+FFFD, and the cap is applied to the encoded length by keeping whole code points until it fits under 1800 with the "Shortened" note. Building the link is wrapped in try/catch with a plain `mailto:info@vantixia.in` fallback, so the error box always shows.

### M3 Build stripping is silent and can leave orphan lines
`build-site.mjs` removed TODO(rajnish) notes without saying which, and a comment on its own line left its indentation behind. The privacy page also left the EmailJS local storage behaviour as an open TODO.

Resolution: Fixed. The build prints every stripped note as `file: text` (still not a failure). A comment alone on its line or lines is removed with the whole line; inline comments are removed on their own. Tested with a multi-line comment. Privacy now states that EmailJS stores the time of the last submission in local storage to limit repeat sends, with no identifier and no cookie.

### M4 `sync-partials.mjs --check` passes when markers are missing
A page without header or footer markers was only warned about, so CI stayed green.

Resolution: Fixed. Missing marker pairs are reported on stderr and make the script exit 1 in both modes. Tested with a temporary page.

### M5 No CI gate for links, canonicals, sitemap or content rules
Resolution: Fixed. New zero-dependency `scripts/lint-site.mjs` (`npm run lint`) checks canonicals against paths, sitemap.xml against existing pages (404 excluded), every internal href/src and #anchor (including absolute tech.vantixia.in URLs, and that targets are on the allow-list), U+2014/U+2013 in public text files (js/vendor excluded), duplicate ids, JSON-LD parsing and exactly one h1. Negative-tested with a temporary broken page (9 problems caught). `deploy.yml` now runs sync check, lint, then build; adds a `pull_request` trigger; uploads the Pages artifact only outside PRs; and gates the deploy job with `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`. Workflow permissions are `contents: read`, with `pages: write` and `id-token: write` only on the deploy job. Note: as specified, a manual `workflow_dispatch` run now builds but no longer deploys.

## Low

### L2/L3 `scripts/serve.mjs` uses a denylist and leaks errors
Resolution: Fixed. The allow-list moved to `scripts/site-files.mjs`, shared by `build-site.mjs`, `serve.mjs` and the linter, and compared lower-cased. Malformed percent-encoding returns 400 "Bad request"; other failures return a generic 500 and log on the server only. Checked on a spare port: `/docs/...`, `/DOCS/...`, `/package.json`, `/scripts/...` and `/Vantixia-info/...` give 404, `/%E0%A4%A` gives 400.

### L4 Print hides content still waiting to reveal
Resolution: Fixed. Reveal hiding is limited to `screen`, and print rules force `.is-pending` content and rules visible.

### L5 Dead CSS
Resolution: Fixed. After grepping all HTML and JS for users, removed `.hero__kicker`, `.hero__body` (and its 60rem block), `.statement`, `.mono` and `.muted`. A class-usage diff found two more with no users, also removed: `.card-grid--4` and the `.section-head > .section-actions` selector. The design-system note about the old hero classes was updated.

### L6 Redundant `[hidden]` rules and stale comments
Resolution: Fixed. Removed `.nav-toggle[hidden]` and `.notice[hidden]` (the global `[hidden] { display: none !important }` covers them), the stale "wrapper carries hidden" comment in `contact/index.html` and the matching comment in `contact.js`; the header comment in `contact.js` now describes the honeypot and timing accurately.

### L7 Sticky header without JS on mobile
Resolution: Fixed. The header is `position: relative` by default and becomes sticky once `.is-enhanced` is set or from 72rem. Checked at 390 wide with JS off: `relative`.

### L8 Honeypot name invites autofill; no minimum time on page
Resolution: Fixed. The field is now `vx_hp_check` with `autocomplete="off"`, `tabindex="-1"`, password-manager ignore hints, inside the existing `aria-hidden` off-screen wrapper. Submissions within 3 seconds of the form appearing are held until 3 seconds have passed and then sent (a filled honeypot still gets a fake success and sends nothing). Holding rather than discarding keeps fast but genuine visitors, such as autofill users, from losing a message. Follow-up for the e2e suite owner: `tests/e2e/contact.spec.ts` still targets `input[name="website"]`, so its two honeypot tests need the new name (tests were read-only for this change).

### L9 JSON-LD references an Organization node that is not on the page
Resolution: Fixed. Every page whose JSON-LD references `https://tech.vantixia.in/#organization` without defining it now carries a minimal Organization node with that `@id`, name and url (18 pages). Article authors are Person objects with url `https://vantixia.in/about/#rajnish-kumar`.

### L10 FAQ questions not in title case; headings inside summary
Resolution: Fixed on the FAQ page, the Home teaser and all eight service pages. Questions are title case, the text sits directly in `<summary class="faq__q">` with no h3, and every FAQPage JSON-LD `name` was updated to match the visible question exactly (verified per page by script). The obsolete `.faq summary > h3` rule was removed and `docs/design-system.md` updated.

### L11 package.json description
Resolution: Fixed. It now says the build copies only the allow-listed public files into `_site/`, and `npm run lint` is added.

### L12 404 marks Services current; Home lacks the RSS link
Resolution: Fixed. The 404 body carries `data-page="not-found"` and `site.js` skips its active-link fallback there. Home now has the RSS alternate link used on the Insights pages.

## Declined

None.
