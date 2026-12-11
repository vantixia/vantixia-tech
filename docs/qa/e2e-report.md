# E2E QA report

Generated 2026-12-11T05:45:29.658Z. Suite: `tests/e2e/`, run with `npm run e2e`. Site: http://127.0.0.1:8080/ (static preview), 22 sitemap URLs plus 404.html.

## Totals

**271 passed, 0 failed, 2 skipped of 273 tests** (a test = one page+width, or one scenario; one test can hold several checks).

| Check group | chromium | firefox | webkit |
|---|---|---|---|
| contact | 5/5 | 5/5 | 5/5 |
| faq | 1/1 | 1/1 | 1/1 |
| keyboard | 1/1 | 1/1 | 0/1 (1 skipped) |
| links | 1/1 | 1/1 | 1/1 |
| reduced-motion | 2/2 | 2/2 | 2/2 |
| 404 | 3/3 | 3/3 | 3/3 |
| nav | 10/10 | 10/10 | 9/10 (1 skipped) |
| menu opens and closes via button and Escape; aria-expanded and focus | 1/1 | 1/1 | 1/1 |
| menu | 1/1 | 1/1 | 1/1 |
| pages | 66/66 | 66/66 | 66/66 |
| **all** | 91/91 | 91/91 | 89/91 |

## Failures

None. Every check passed in every browser.

## Check-level results (pass/fail counts, each count is one assertion instance)

| Check | chromium | firefox | webkit |
|---|---|---|---|
| 404-content | 3 pass | 3 pass | 3 pass |
| 404-has-home-link | 3 pass | 3 pass | 3 pass |
| 404-single-h1 | 3 pass | 3 pass | 3 pass |
| 404-status | 3 pass | 3 pass | 3 pass |
| brand-home | 1 pass | 1 pass | 1 pass |
| console-errors | 66 pass | 66 pass | 66 pass |
| contact-again | 1 pass | 1 pass | 1 pass |
| contact-aria-invalid | 3 pass | 3 pass | 3 pass |
| contact-email-format | 1 pass | 1 pass | 1 pass |
| contact-error-keeps-values | 1 pass | 1 pass | 1 pass |
| contact-error-one-request | 1 pass | 1 pass | 1 pass |
| contact-error-submit-reenabled | 1 pass | 1 pass | 1 pass |
| contact-focus-first-invalid | 1 pass | 1 pass | 1 pass |
| contact-honeypot-hidden | 1 pass | 1 pass | 1 pass |
| contact-honeypot-no-request | 1 pass | 1 pass | 1 pass |
| contact-mailto-fallback | 1 pass | 1 pass | 1 pass |
| contact-no-request-when-invalid | 1 pass | 1 pass | 1 pass |
| contact-success-focus | 1 pass | 1 pass | 1 pass |
| contact-success-form-hidden | 1 pass | 1 pass | 1 pass |
| contact-success-one-request | 1 pass | 1 pass | 1 pass |
| contact-validation | 3 pass | 3 pass | 3 pass |
| csp-violations | 66 pass | 66 pass | 66 pass |
| cta-contact | 1 pass | 1 pass | 1 pass |
| failed-requests | 66 pass | 66 pass | 66 pass |
| faq-click-restore | 18 pass | 18 pass | 18 pass |
| faq-click-toggle | 18 pass | 18 pass | 18 pass |
| faq-has-items | 1 pass | 1 pass | 1 pass |
| faq-keyboard | 1 pass | 1 pass | 1 pass |
| footer-links | 18 pass | 18 pass | 18 pass |
| foreign-requests | 66 pass | 66 pass | 66 pass |
| horizontal-overflow | 66 pass | 66 pass | 66 pass |
| http-200 | 66 pass | 66 pass | 66 pass |
| kb-focus-ring | 1 pass | 1 pass | skipped |
| kb-reaches-cta | 1 pass | 1 pass | skipped |
| kb-reaches-footer | 1 pass | 1 pass | skipped |
| kb-reaches-header | 1 pass | 1 pass | skipped |
| link-anchor-exists | 97 pass | 97 pass | 97 pass |
| link-external-https | 199 pass | 199 pass | 199 pass |
| link-external-rel | 199 pass | 199 pass | 199 pass |
| link-internal-200 | 33 pass | 33 pass | 33 pass |
| link-mailto-syntax | 45 pass | 45 pass | 45 pass |
| menu-close-button | 1 pass | 1 pass | 1 pass |
| menu-close-focus-toggle | 1 pass | 1 pass | 1 pass |
| menu-closed-initially | 1 pass | 1 pass | 1 pass |
| menu-escape-closes | 1 pass | 1 pass | 1 pass |
| menu-escape-focus-toggle | 1 pass | 1 pass | 1 pass |
| menu-link-navigates | 1 pass | 1 pass | 1 pass |
| menu-open-expanded | 1 pass | 1 pass | 1 pass |
| menu-open-focus-in-nav | 1 pass | 1 pass | 1 pass |
| meta-description | 66 pass | 66 pass | 66 pass |
| nav-aria-current | 7 pass | 7 pass | 7 pass |
| nav-aria-current-child | 2 pass | 2 pass | 2 pass |
| nav-out-rel | 1 pass | 1 pass | 1 pass |
| nav-reaches-page | 6 pass | 6 pass | 6 pass |
| page-errors | 66 pass | 66 pass | 66 pass |
| reduced-motion-no-running-animations | 2 pass | 2 pass | 2 pass |
| reduced-motion-visible | 2 pass | 2 pass | 2 pass |
| single-h1 | 66 pass | 66 pass | 66 pass |
| skip-link-first-tab | 1 pass | 1 pass | skipped |
| skip-link-focus-in-main | 1 pass | 1 pass | skipped |
| skip-link-hash | 1 pass | 1 pass | skipped |
| skip-link-visible-on-focus | 1 pass | 1 pass | skipped |
| title | 66 pass | 66 pass | 66 pass |
| **total checks** | 1358 pass / 0 fail | 1358 pass / 0 fail | 1350 pass / 0 fail |

Skipped (harness limitation): [webkit] keyboard: tab through Home header, CTA and footer with visible focus ring; [webkit] nav: skip link moves to main content. Playwright WebKit follows Safari's default of not tabbing to links, so the link-based keyboard path cannot run there.

**Total assertions: 4066 passed, 0 failed.**

## Page weight (transferred bytes: response headers + body, fresh cache, after scrolling the page)

| Page | chromium 1440 KB | chromium 390 KB | firefox 1440 KB | webkit 1440 KB |
|---|---|---|---|---|
| / | 262.2 | 262.2 | 305.2 | 262.1 |
| /services/ | 216.0 | 216.0 | 259.0 | 215.9 |
| /services/product-discovery/ | 215.2 | 215.2 | 258.2 | 215.1 |
| /services/web-apps/ | 215.2 | 215.2 | 258.2 | 215.0 |
| /services/mobile-apps/ | 215.0 | 215.0 | 258.0 | 214.8 |
| /services/apis-backends/ | 215.1 | 215.1 | 258.1 | 215.0 |
| /services/ai-llm-integration/ | 215.6 | 215.6 | 258.6 | 215.5 |
| /services/cloud-devops/ | 214.8 | 214.8 | 257.8 | 214.7 |
| /services/qa-automation/ | 214.7 | 214.7 | 257.7 | 214.6 |
| /services/secure-code-review/ | 216.5 | 216.5 | 259.5 | 216.3 |
| /process/ | 211.4 | 211.4 | 254.4 | 211.3 |
| /engagements/ | 211.4 | 211.4 | 254.4 | 211.3 |
| /about/ | 213.8 | 213.8 | 256.7 | 213.6 |
| /faq/ | 219.7 | 219.7 | 262.7 | 219.6 |
| /contact/ | 228.9 | 228.9 | 271.8 | 228.7 |
| /insights/ | 209.9 | 209.9 | 252.9 | 209.7 |
| /insights/threat-modelling-new-web-app/ | 222.4 | 222.4 | 265.4 | 222.3 |
| /insights/shipping-llm-features-safely/ | 221.4 | 221.4 | 264.4 | 221.3 |
| /insights/pre-release-security-review/ | 221.5 | 221.5 | 264.5 | 221.4 |
| /privacy/ | 213.9 | 213.9 | 256.9 | 213.7 |
| /terms/ | 214.1 | 214.1 | 257.1 | 214.0 |
| /security-policy/ | 209.5 | 209.5 | 252.5 | 209.3 |

## Lighthouse (Chrome stable via CLI, simulated throttling defaults, local server)

| URL | Form | Perf | A11y | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| / | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.001 | 0 ms |
| / | mobile | 93 | 100 | 100 | 100 | 1.2 s | 0 | 310 ms |
| /services/web-apps/ | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.002 | 10 ms |
| /services/web-apps/ | mobile | 100 | 100 | 100 | 100 | 1.2 s | 0 | 30 ms |
| /contact/ | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.001 | 0 ms |
| /contact/ | mobile | 99 | 100 | 100 | 100 | 1.2 s | 0 | 110 ms |
| /insights/shipping-llm-features-safely/ | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.001 | 0 ms |
| /insights/shipping-llm-features-safely/ | mobile | 100 | 100 | 100 | 100 | 1.2 s | 0 | 30 ms |

## Notes

- The contact tests mask `navigator.webdriver` because the EmailJS SDK is configured with `blockHeadless: true` and would refuse (451) any automated browser before sending. All `api.emailjs.com` traffic is fulfilled by `page.route` stubs; nothing reaches EmailJS.
- External links are only checked for syntax, https and `rel` (noopener); none were requested.
- Weights are measured against the local static server; production (GitHub Pages) serves gzip/brotli, so text asset sizes here may be overstated if the local server does not compress. Check response sizes in firefox/webkit are non-zero (see table).
- Links test runs per browser but is DOM-based and expected to behave identically.
