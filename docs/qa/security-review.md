# Security review: tech.vantixia.in (static site, GitHub Pages)

Date: 2026-12-11. Read-only review; no site files were modified. CSP checker: scratchpad `sec/csp-check.mjs` (run `node csp-check.mjs <repo root>`).

Counts: critical 0, high 1, medium 2, low 3, info 7.

## Findings

### H1 (high): Non-site folders will be published (repo root is the Pages root, `.nojekyll` present)
- Files: repo root; `.nojekyll`; `.gitignore` only lists `node_modules/`, `test-results/`, `playwright-report/`.
- Evidence: GitHub Pages serves the whole root. `.nojekyll` also turns off Jekyll's default exclusion of dot-folders, so these become public URLs:
  - `.handoff/PROGRESS.md` (internal plan, local paths `F:\GIT FOLDERS\...`, parent repo references)
  - `.claude/scheduled_tasks.lock` (session id, pid), `.impeccable/*` (tool cache with local absolute paths)
  - `content-drafts/*.md` (unpublished legal and article drafts full of `TODO(rajnish)` legal questions)
  - `vantixia-info/` (BRIEF.md, parent-brand-notes.md, site.ts: internal brief, local paths, parent repo recon)
  - `docs/` (site plan, css requests, design-critic review, about 40 QA screenshots, page-template.html)
  - `scripts/`, `package.json`, `package-lock.json`, `partials/`
- Fix (pick one, preferably the first):
  1. Deploy with a GitHub Actions Pages workflow that uploads an allow-listed staging directory (index.html, 404.html, `*/index.html`, css, js, img, fonts, .well-known, robots.txt, sitemap.xml, feed.xml, CNAME) via `actions/upload-pages-artifact`. Nothing else is published, whatever is in the repo.
  2. Or move the site into its own folder and the tooling/docs out of the published root. Note "Deploy from branch" only supports `/` or `/docs`, so `docs/` itself would be public.
  3. Or add the folders to `.gitignore` (and keep them out of the repo). This is the weakest option because it removes them from version control. Add `.claude/`, `.impeccable/`, `.handoff/` to `.gitignore` regardless.
  4. Before first push, confirm `git ls-files` contains none of the above if you choose option 3.
- Note: the repo is not yet a git repository, so nothing is exposed yet. Fix before first push.

### M1 (medium): EmailJS endpoint abuse risk (public key, no server-side protection yet)
- File: `js/contact.js` lines 19-28 (service `service_l9i8ffz`, template `template_plsjo1t`, public key `Abmv_rFKaV1wgG-zJ`).
- Evidence: these three identifiers are public by design and are the only identifiers in the tree (no private key, no other secrets found). But `blockHeadless`, `limitRate` (10 s throttle in localStorage) and the honeypot are all client-side. Anyone can call `https://api.emailjs.com/api/v1.0/email/send` directly with the three IDs, bypassing all of them and spamming `info@vantixia.in` or exhausting the EmailJS monthly quota. The header TODO states domain allow-listing is not yet confirmed.
- Fix (owner actions in the EmailJS dashboard): enable domain allow-listing for `tech.vantixia.in` (and `vantixia.in` if the key is shared); add reCAPTCHA (or hCaptcha/Turnstile equivalent supported by EmailJS) on the template; set a daily send cap/quota alert; consider a dedicated service/template/key for tech so a spam flood does not take down the parent site's form. Adding captcha needs `https://www.google.com` and `https://www.gstatic.com` in CSP `script-src`/`frame-src`/`connect-src` for the contact page only.

### M2 (medium-low): Internal `TODO(rajnish)` comments ship in public HTML/JS
- Files: 93 comments across 25 files (all pages, `js/contact.js`), e.g. `privacy/index.html:167`, `contact/index.html:107,241,323`, `about/index.html:146`, `404.html:104`.
- Evidence: view-source reveals legal-entity doubts, Udyam registration number, EmailJS retention uncertainty, and `js/contact.js` line 18 which says domain allow-listing is not yet confirmed (a hint to attackers, see M1). Not credentials, but it leaks internal state and looks unfinished.
- Fix: resolve or strip all `TODO(` comments from deployed HTML/JS in the staging step (a simple build-time `sed`/node strip), keeping them in a private tracker. At minimum remove the allow-listing line from `contact.js`.

### L1 (low): Honeypot returns fake success only client-side
- File: `js/contact.js` submit handler (`trap.value` check).
- Evidence: logic is correct for naive bots, but bots posting straight to EmailJS skip it entirely (see M1). No server-side check exists because there is no server.
- Fix: covered by M1 (captcha/allow-list). Keep the honeypot as a cheap filter.

### L2 (low): CSP delivered via `<meta>`; some directives and headers cannot be set
- Files: every `*.html`.
- Evidence: `frame-ancestors`, `report-uri` and `sandbox` are ignored in meta CSP; GitHub Pages does not allow custom response headers (no `X-Content-Type-Options`, `Permissions-Policy`, HSTS tuning). This is documented, not a bug. Clickjacking protection is therefore absent.
- Fix: optional: place Cloudflare (or similar) in front of the CNAME to add `Content-Security-Policy` headers incl. `frame-ancestors 'none'`, HSTS and `X-Content-Type-Options: nosniff`. Otherwise accept. In GitHub Pages settings confirm "Enforce HTTPS" is ticked.

### L3 (low): `img-src data:` allowed
- Evidence: all pages allow `data:` images. Low risk (images cannot execute script), but only needed if a data URI is actually used.
- Fix: grep for `data:` in CSS/HTML; if unused, drop it from `img-src`.

### I1 (info): CSP verified on all 23 pages
Checker result: 23 pages, 0 failures. Every page has the meta CSP: `default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'`. No `unsafe-inline`/`unsafe-eval`. No inline `<script>` except `application/ld+json`; no inline event handlers; no `style=` attributes; no `<style>` blocks. Only `contact/index.html` adds `https://api.emailjs.com` to `connect-src`.

### I2 (info): Contact form code review is clean
`js/contact.js`: no `innerHTML`/`insertAdjacent`/`document.write`/`eval` anywhere in `js/`; error output uses `textContent`. Mailto fallback uses `encodeURIComponent` for subject and body, so CR/LF header injection through `name` is not possible; body is capped at 1800 chars; address is a constant. Errors shown to users are generic strings by HTTP status; `console.error` logs status code only, never user data. Input is validated for name/email/building; email regex is non-catastrophic.

### I3 (info): Vendored EmailJS verified
`js/vendor/emailjs-5.0.3.min.js` sha256 `28836c0a740f959f16368e84f6a5e3869ece9bd7c957b09dd3c238d6690f4c01` is identical to `dist/email.min.js` in `npm pack @emailjs/browser@5.0.3`. Licence file present. Library stores last-send time in localStorage (privacy page TODO notes this).

### I4 (info): External links, referrer, third-party requests
All external anchors carry `rel="noopener noreferrer"`; no `target="_blank"` without it. `<meta name="referrer" content="strict-origin-when-cross-origin">` on all pages. No CDN, font, analytics or other third-party resource loads on any page (fonts self-hosted under `/fonts`); the only cross-origin request is EmailJS on form submit. No `http://` references.

### I5 (info): Secrets scan
No API keys, tokens, private keys, passwords or personal emails in the deployable tree. Only email is `info@vantixia.in` (public). Local paths (`F:\GIT FOLDERS\...`) appear only in `.handoff/`, `vantixia-info/`, `.impeccable/`, `docs/` (see H1). `node_modules/` is gitignored.

### I6 (info): `.well-known/security.txt`
Contact `mailto:info@vantixia.in`, Expires `2027-10-19T00:00:00.000Z` (future, under one year), Preferred-Languages, Canonical `https://tech.vantixia.in/.well-known/security.txt`, Policy `https://tech.vantixia.in/security-policy/` all present and valid per RFC 9116. Optional: PGP-sign it and add `Encryption:`; calendar a renewal before Oct 2027. Make sure `.well-known/` is in the staging allow-list from H1.

### I7 (info): Dependencies
`npm audit --omit=dev`: 0 vulnerabilities. `npm audit`: 0 vulnerabilities (only devDependency `@playwright/test` 1.65.2; dev tooling, not deployed).

## Owner actions summary
1. Change deployment so only site files are published (H1) before the first push.
2. EmailJS: domain allow-list, captcha, quota alerts, ideally a dedicated tech key/template (M1).
3. Strip `TODO(` comments from published output (M2).
4. Tick "Enforce HTTPS" in Pages settings; optionally front with Cloudflare for real headers (L2).
