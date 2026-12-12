# Open Questions for Rajnish (Before Launch)

These are the `TODO(rajnish)` notes in the source. They are stripped from the published build, and `npm run build` prints every one. None blocks the site from working; most change wording.

## Business (Affect Many Pages)

1. **cal.com booking link** (50 places): the link is the parent's security scoping call (`cal.com/vantixia/scoping-call-vantixia`). Keep it, or create a separate software-project event and send the URL.
2. **Your role in software engagements** (Home founder strip, About): the copy states only what vantixia.in states. Confirm how you are involved.
3. **Tech stacks** (8 service pages + FAQ): pages say "typical stack, chosen per project". Name preferred languages and frameworks if you want them listed.
4. **Reply time**: vantixia.in promises one business day. Confirm the same applies here, or give another.
5. **Articles**: approve the three Insights articles (topic, wording, byline).

## Commercial and Legal

6. **IP ownership** (Engagements, FAQ, Terms): answers defer to the contract. State a default position if you want one (for example, client owns bespoke deliverables on full payment).
7. **Billing descriptions** for the three engagement models.
8. **NDAs**: confirm you sign client NDAs before scoping calls.
9. **Legal entity name** operating the site (parent: "Vantixia Cybersecurity", MSME-registered).
10. **Effective dates** for Privacy, Terms, Security Policy (set on publication), and a review of the adapted wording.
11. **Governing law** (mirrored: India, courts at Delhi), liability position for development work, open-source licence disclosure, licence for article code snippets.
12. **Privacy**: retention period for enquiries, whether enquiries are shared between the two practices, which laws to cite (DPDP Act 2023, GDPR), postal address, hosting provider (planned GitHub Pages).
13. **Security policy**: 2 business day acknowledgement, safe harbour wording, `security.txt` Policy URL.

## Contact Form (EmailJS)

14. The form reuses the parent's EmailJS service, template and public key, tagging each enquiry `source: tech.vantixia.in`. Keep that, or create a tech-specific template.
15. **Before launch, in the EmailJS dashboard:** add `tech.vantixia.in` to the domain allow-list, and enable a captcha or rate limit. The site's own protections (honeypot, 3 second minimum, throttle) run in the browser only.

## Hosting (Gate: Nothing Pushed Yet)

16. **GitHub org** for the repo (assumed `vantixia`, giving DNS `CNAME tech vantixia.github.io`).
17. **Repo visibility**: if public, `docs/`, `content-drafts/` and `vantixia-info/` are browsable on GitHub (they are never on the website). Make the repo private, or exclude those folders.
18. **Parent site link**: `docs/parent-site-link.diff` adds links from vantixia.in to this site. It is a proposal only; apply it to the cyberxield repo if you want it.

## Scroll-Story Rebuild (Added 2026-12-11 by the Build Agent)

19. **JS budget versus the diagram module.** The design-lab `diagram.js` is 30.3 KB gzip by itself, and the rebuild budget for added JS (excluding the logo) is 30 KB gzip; Lenis (9.9 KB) and the moments core come on top. Default: measure the budget per page, load `diagram.js` only on pages that draw a diagram, and trim the layouts we do not use (hub, ring and lanes are the ones needed) in Phase 5. Say if the budget is meant site-wide instead.
20. **Home mobile performance is 79 before the rebuild** (Lighthouse 13.8.0, `docs/qa/rebuild/baseline.md`), below the 90 budget, because of the 3D logo's start-up cost. Default: fix it in Phase 4 by starting the logo after first idle or input, with the 2D mark painted first.
21. **Font preloads (typography task 1.2).** The vantixia.in type spec says to preload only the hero h1 weight. With only Chakra Petch 700 preloaded, Lighthouse measured layout shift on swap (CLS 0.0002 to 0.0084: the nav, Chakra Petch 500; h2s and buttons, 600; intros, IBM Plex Sans 400), because no fallback can match a line's width exactly. Default: preload all four faces that paint above the fold (Chakra Petch 700, 600, 500 and IBM Plex Sans 400, about 51 KB). CLS is then 0.0000 on Home, About and Web Apps, desktop and mobile, with LCP 0.4 to 1.8 s. To go back to one preload, delete three `<link rel="preload">` lines per page and accept CLS of about 0.005.
22. **404 gradient text colours.** The spec asks for "our blue-to-red gradient" on the 404 code. The pure mark blue is 2.48:1 on ink, below the 3:1 large text needs, so the gradient runs between the text-safe tints `--blue-text` and `--red-text` (both above 9:1). Say if the pure mark colours are wanted anyway.
23. **JS budget on Home once every moment is wired (Phase 2 measurement).** The motion layer adds, in gzip: `js/scroll.js` 3.2 KB, `js/chapters.js` 2.3 KB, Lenis 10.0 KB (desktop mouse only, fetched when idle; phones never load it), the moments core (`lib.js` and `moments.js`) 6.9 KB, and 1.0 to 1.8 KB per moment. `js/motion.js` is 0.15 KB smaller than before. Pages without a moment add 5.5 KB on phones and 15.5 KB on desktops. Home, which the design doc gives all seven moments, would add about 32.8 KB on a desktop: 2.8 KB over the 30 KB budget. The files ship as readable source with long comments; stripping comments in `npm run build` takes the same set to about 23 KB. Default: add a comment-stripping (or minifying) step to the build in Phase 6, verified with `npm view` if it needs a package, and measure Home again then; until then the budget is met on every page that exists today. Say if you would rather drop a moment from Home instead.
