# Vantixia Technologies Website

Source for [tech.vantixia.in](https://tech.vantixia.in), the website of Vantixia Technologies, the engineering practice of Vantixia. It builds web, mobile, API, AI and cloud software with security built in from the first design session: threats are modelled early, security is reviewed on every merge, and a pre-release pentest is run by researchers from Vantixia Cybersecurity.

The parent site is [vantixia.in](https://vantixia.in), the website of Vantixia Cybersecurity, a founder-led offensive security practice based in Delhi, India. This site links to it for the security side of the work. Both sites are run by the same founder, Rajnish Kumar.

## Structure

The site is plain HTML, CSS and JavaScript with no framework and no bundler. The repository root is the web root. Each page is a folder with an `index.html`, so `/services/web-apps/` lives at `services/web-apps/index.html`.

Since the scroll-story rebuild (December 2026, `docs/site-plan.md` section 11) every page is a run of full-bleed chapters: `main > section[data-chapter="ink" | "paper"]`. Paper chapters are building, ink chapters are breaking; the first chapter is an ink hero and the last an ink close. Pages with four or more chapters carry an edge rail. Components, tokens, motion and the 3D mark are documented in `docs/design-system.md`; new pages start from `docs/page-template.html`.

Published paths (the allow-list in `scripts/site-files.mjs`):

| Path | Contents |
|---|---|
| `index.html`, `404.html` | Home page and not-found page |
| `about/`, `contact/`, `engagements/`, `faq/`, `process/`, `privacy/`, `terms/`, `security-policy/` | One folder per page |
| `services/` | Services overview and the eight service pages |
| `insights/` | Listing page plus one folder per article |
| `css/site.css` | All styles, in cascade layers: tokens, base, chapter (ink and paper grounds), layout, legacy, components, moments, utilities |
| `js/site.js` | Navigation toggle, scrollable table regions, footer year |
| `js/scroll.js` | The page's one scroll loop; Lenis smooth scroll on desktop mouse wheels only |
| `js/chapters.js` | Header takes the theme of the chapter beneath it and compacts; the edge rail of chapters |
| `js/motion.js` | Stroke reveals, reading progress bar, the process timeline, the Home "Built, Then Broken" pinned sequence, the moment loader and the delayed 3D logo start |
| `js/moments/` | Design-lab scroll moments (`word-highlight`, `marquee-row`, `counter-rolls` in use), loaded only on pages that carry one |
| `js/site/diagrams.js` | Hand-drawn SVG service and orbit diagrams (Home, Services overview, the eight service pages) |
| `js/logo3d.js`, `js/logo-mesh.js` | The interactive 3D V mark on Home: hero, then docked into "Built, Then Broken" through five stages |
| `js/contact.js` | Contact form, loaded only on `/contact/` |
| `js/vendor/` | Vendored EmailJS SDK, Lenis 1.3.30 and OGL 1.0.11, each with its licence (no CDN) |
| `fonts/` | Self-hosted woff2 files with their licences |
| `img/` | Brand mark and Open Graph images |
| `partials/` | `header.html` and `footer.html`, the source for the shared header and footer |
| `.well-known/` | `security.txt` |
| `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml`, `feed.xml` | Publishing and SEO files |

Internal and never published: `docs/` (plan, design system, page template, QA output), `content-drafts/` (article and legal drafts), `vantixia-info/` (brand brief and parent facts), `scripts/` (tooling), `tests/` (Playwright), and `.handoff/` (session notes). `node_modules/`, `_site/`, `test-results/`, `.claude/` and `.impeccable/` are also git-ignored. The build copies only the allow-listed paths, so none of the internal folders reach the live site.

## Run Locally

Use Node 22, the version CI runs.

```bash
npm install                    # dev tooling only (Playwright)
npm run serve                  # http://127.0.0.1:5173
node scripts/serve.mjs 8080    # any port; 8080 is what the e2e tests expect
```

The local server mirrors GitHub Pages. `/about` redirects to `/about/`, unknown paths return the 404 page with status 404, and only allow-listed paths are served. There is no build step for preview: refresh the browser after an edit.

## Editing Content

- Edit a page's `index.html` directly. Content is plain HTML.
- The header and footer exist only in `partials/header.html` and `partials/footer.html`. After changing either, run `npm run sync`. It stamps them between the `header:start` / `header:end` and `footer:start` / `footer:end` markers on every page and sets `aria-current` on the matching nav link. Do not edit the header or footer inside a page; the next sync overwrites it.
- Keep these in step on every page you change: `<title>` (at most 60 characters), meta description (120 to 160 characters), `<link rel="canonical">`, `og:url` (identical to the canonical), `og:title`, `og:description`, `og:image`, `twitter:image` (the file must exist in `img/`), and the JSON-LD block. `npm run lint` checks these.
- Content rules: no em or en dashes, British spelling, title-case headings, and no invented clients, testimonials, statistics, case studies or people. Only Rajnish Kumar is named.
- Open decisions are marked `TODO(rajnish)` in the source. The build strips them from published files and prints each one, so the build log shows what is still open.
- No inline `<script>` blocks and no `style=""` attributes. The Content Security Policy blocks both.

## Adding a Page

1. Create `<folder>/index.html` by copying `docs/page-template.html`. Replace every `EDIT` value and delete the instruction comments.
2. Use only the components documented in `docs/design-system.md`. Keep the Content Security Policy meta tag identical to the other pages.
3. If the page sits in a new top-level folder, add that folder name to `ALLOW` in `scripts/site-files.mjs`. Nested folders under an allow-listed folder (for example a new `services/<slug>/`) need no change.
4. Add the page's URL to `sitemap.xml`. Lint fails if a page is missing from the sitemap or if the sitemap lists a URL that is not a page.
5. Link the page from the navigation or footer in `partials/` if it should be reachable, then run `npm run sync`.
6. Run `npm run sync:check` and `npm run lint`.

## Adding an Article

1. Create `insights/<slug>/index.html`. Copy an existing article such as `insights/shipping-llm-features-safely/` rather than the generic template, so the article layout, `og:type` "article" and Article JSON-LD carry over. Set the author to Rajnish Kumar, referenced as `https://vantixia.in/about/#rajnish-kumar`.
2. Add a link to the article on the listing at `insights/index.html`.
3. Add an entry for the article to `feed.xml` and its URL to `sitemap.xml`.
4. Create the social image. Add a card for the article to the `cards` list in `scripts/og-image.mjs` (file `og-<slug>.png`, label "Insights", the title as the headline, and "By Rajnish Kumar" as the footer). Start `npm run serve`, then run `npm run og`. Point `og:image` and `twitter:image` at `/img/og-<slug>.png`, and commit the PNG. Lint checks that the file exists.
5. Run `npm run sync`, `npm run sync:check` and `npm run lint`.

Draft in `content-drafts/` first if the article should stay private until it is approved.

## Checks

| Command | What it does |
|---|---|
| `npm run sync:check` | Fails if any page's header or footer differs from `partials/`, or a marker pair is missing. Writes nothing. |
| `npm run lint` | Zero-dependency checks: canonical and `og:url` match the page path, sitemap matches the pages, internal links and anchors resolve, no dashes, no duplicate ids, one h1, title and description lengths, JSON-LD parses, social image files exist. |
| `npm run build` | Copies the allow-listed paths into `_site/`, strips `TODO(rajnish)` notes and prints them, and minifies the CSS. Fails if a TODO survives in published HTML or JS. |
| `npm run typecheck` | TypeScript 7 check of the new ES modules listed in `jsconfig.json`. |
| `npm run e2e` | Playwright across Chromium, Firefox and WebKit. Needs `node scripts/serve.mjs 8080` running and browsers installed once with `npx playwright install`. For another port set `E2E_ORIGIN`, for example `E2E_ORIGIN=http://127.0.0.1:5174 npx playwright test --project=chromium`. |
| `npm run shoot` | Full-page screenshots at 1440 and 390 pixels into `docs/qa/`. Optional. |

The gate run before every rebuild commit: `npm run sync`, `npm run sync:check`, `npm run lint`, `npm run typecheck`, `npm run build`, then the Chromium e2e suite against a server on port 5174.

QA scripts (optional, server on 5174 unless an origin is passed; output goes to `docs/qa/rebuild/`, PNG and raw Lighthouse JSON are git-ignored):

| Script | What it does |
|---|---|
| `scripts/qa-rebuild-shoot.mjs <outDir> <origin>` | Full-page shots of every sitemap page and the 404 at 1440 and 390; fails on console, page or HTTP errors. Before and after sets are `docs/qa/rebuild/before/` and `after/`. |
| `scripts/qa-js-budget.mjs` | Added JavaScript per page type, gzip (Home budget 30,000 bytes, excluding the logo). |
| `scripts/qa-lh-set.mjs`, `qa-lh-run.mjs`, `qa-lh-summary.mjs` | Lighthouse 13.8.0 (via `npx`) three runs per page and form factor, and a summary of score, LCP, TBT, CLS and long tasks. |
| `scripts/qa-text-diff.mjs <ref>` | Content guard: the visible words of `main` and every JSON-LD block against a git ref. |
| `scripts/qa-inner-sweep.mjs`, `qa-overflow.mjs`, `qa-overflow-fine.mjs` | Sideways overflow and JavaScript-off checks on every page in one browser. |
| `scripts/qa-a11y-probe.mjs`, `qa-leading.mjs` | Tap target, focus and line-height probes. |
| `scripts/qa-home-chapters.mjs`, `qa-home-motion.mjs`, `qa-motion-frames.mjs` | Home chapter screenshots and motion filmstrips for review. |
| `scripts/qa-logo3d*.mjs` | 3D mark captures, stages, frame time and robustness (context loss, resize, hidden tab, touch). |
| `scripts/qa-engines.mjs` | Runs the e2e suite spec by spec on Firefox and WebKit. |

The e2e suite checks every sitemap page at 1440, 768 and 390 pixels for HTTP 200, one h1, a title, console errors, CSP violations, foreign requests and horizontal overflow. It also checks that every internal link returns 200, the contact form states (validation, success, error, honeypot), keyboard navigation, reduced motion and the 404 page. EmailJS requests are stubbed with `page.route`, so nothing leaves the machine. Results are written to `docs/qa/e2e/results.json`.

## Deploy

The workflow in `.github/workflows/deploy.yml` runs on every push and pull request:

- **Pull requests:** sync check, lint and build. Nothing is uploaded or deployed.
- **Push to `main`, or a manual run from `main`:** the same checks, then `_site/` is uploaded as a Pages artifact and deployed.

The workflow does not run Playwright, so run `npm run e2e` locally before merging.

One-time setup, owner only:

1. In the repository, go to Settings > Pages and set Source to "GitHub Actions".
2. The custom domain is `tech.vantixia.in`, set by the `CNAME` file in the repository.
3. At the registrar, add `CNAME tech <org>.github.io`, where `<org>` is the GitHub organisation. The plan assumes `vantixia`; confirm it before publishing.
4. Once the certificate is issued, tick Enforce HTTPS in the Pages settings.

## Contact Form

- The form lives at `/contact/` and collects name, email, company (optional), what the visitor is building, project type, timeline, existing code and notes. A hidden honeypot field (`vx_hp_check`) silently blocks bots.
- It sends with the EmailJS SDK vendored in `js/vendor/`. `js/contact.js` uses the same EmailJS service, template and public key as vantixia.in, so enquiries reach the shared inbox. Each message carries `source: tech.vantixia.in`. Whether to keep the shared template or create a separate one for tech enquiries is still open.
- On failure the form keeps the visitor's answers and offers a `mailto:` fallback to info@vantixia.in.
- The CSP is identical on every page except `/contact/`, which alone adds `connect-src https://api.emailjs.com`. If you change the policy, change it on every page.
- Owner actions in the EmailJS dashboard: allow-list `tech.vantixia.in` as a permitted domain, set a rate limit on the service, and enable a captcha if spam appears.

## Security

- Every page carries a Content Security Policy meta tag: `default-src 'self'`, scripts and styles only from the site, no inline scripts, and self-hosted fonts and images. A meta tag cannot set `frame-ancestors` or `report-uri`, and GitHub Pages does not let the site set those headers, so anti-framing is not enforced.
- External links use `rel="noopener noreferrer"`, and the referrer policy is `strict-origin-when-cross-origin`. The site uses no analytics, cookies or third-party scripts.
- `.well-known/security.txt` expires on 2027-10-19. Renew the `Expires` field before then, keeping it no more than a year ahead.
- Security issues in this site should be reported through [the security policy](https://tech.vantixia.in/security-policy/).

## Contact

- Email: [info@vantixia.in](mailto:info@vantixia.in)
- Book a scoping call: [cal.com/vantixia/scoping-call-vantixia](https://cal.com/vantixia/scoping-call-vantixia)
- LinkedIn: [linkedin.com/company/vantixiasec](https://linkedin.com/company/vantixiasec)
- X: [x.com/vantixiasec](https://x.com/vantixiasec)
- YouTube: [youtube.com/@VANTIXIASEC](https://www.youtube.com/@VANTIXIASEC)
