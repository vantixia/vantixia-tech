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
