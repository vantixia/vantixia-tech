# SEO Review: tech.vantixia.in

Date: 2026-12-11. Scope: every public page in the build allow-list (`scripts/site-files.mjs`), the shared partials, `sitemap.xml`, `feed.xml`, `css/site.css` and the build and lint scripts. The parent site `F:\GIT FOLDERS\cyberxield` (vantixia.in) was read only, never edited.

Hard rules applied throughout: no invented clients, statistics or claims; Rajnish Kumar is the only named person; British spelling; no em or en dashes; title-case headings.

Each finding has a Resolution line, added after the fix was applied and checked with `npm run sync`, `npm run lint` and `npm run build`.

---

## High

### 1. Service titles, descriptions, H1s and ledes do not match buyer search intent

Service pages are titled with internal service names ("Web Application Development", "AI and LLM Integration", "Secure Code Review and Pre-release Pentest"), which are not the phrases buyers search for. Several descriptions fall outside 120 to 160 characters, and the Secure Code Review title is over 60 characters.

Target titles (60 characters or fewer including " | Vantixia Technologies"):

| Page | Title | H1 |
|---|---|---|
| web-apps | Secure Web App Development in India | Secure Web Application Development |
| ai-llm-integration | LLM Integration Consultancy, India | LLM Integration Consultancy |
| secure-code-review | Pre-release Penetration Testing | unchanged, plus H2 "Pre-release Penetration Testing for Software You Are About to Ship" and Service `serviceType` "Pre-release Penetration Testing" |
| apis-backends | Secure API and Backend Development | unchanged |
| mobile-apps | iOS and Android App Development | unchanged |
| cloud-devops | Cloud and DevOps Services | unchanged |
| qa-automation | QA and Test Automation Services | unchanged |

"India" is used only on Home, web-apps, the LLM page and the services index, so it reads as location context rather than keyword stuffing.

Resolution: Applied. All seven titles, the web-apps and LLM descriptions, H1s and lede first sentences changed as above; og:title, twitter:title and Service JSON-LD `name`/`description` kept in step. The secure-code-review H2 sits above What You Get and its Service `serviceType` is "Pre-release Penetration Testing". The other four descriptions were already 120 to 160 characters (checked by the new lint rule) and were kept.

### 2. Home title and description

Title is 64 characters and carries no service or location term; description is 186 characters and truncates.

Resolution: Applied. Title "Vantixia Technologies: Secure Software Development in India" (59), description "Vantixia Technologies builds web apps, mobile apps, APIs, AI features and cloud platforms in India, then security researchers attack them before release." (155). og:title keeps the brand line.

### 3. Article titles over 60 characters

"Threat Modelling a New Web App Before the First Commit" and "What a Pre-release Security Review Actually Checks" both exceed 60 characters with the suffix.

Resolution: Applied. Titles are now "Threat Modelling a New Web App | Vantixia Technologies" and "Pre-release Security Review Checks | Vantixia Technologies"; og:title and twitter:title match. H1 and JSON-LD `headline` unchanged.

### 4. Thin contextual internal linking

Service pages do not link to the articles that support them, articles link to services only from a footer box, articles do not link to each other, and Home does not surface the Insights at all. Search engines and readers both lose the topical connections.

Resolution: Applied. A "Further Reading" block (existing `index-list` component) on ai-llm-integration (to Shipping LLM Features Safely), secure-code-review (to the pre-release review article) and web-apps, product-discovery and apis-backends (to the threat modelling article). Each article now has descriptive in-body links to the relevant services and a "Next Article" link in the cycle threat modelling, pre-release review, shipping LLM, threat modelling. Home has a "Latest Insights" section between the FAQ teaser and the CTA band listing the three articles with the Insights index styling. The LLM article's closing sentence links to the AI service and the pre-release testing page.

### 5. No inbound links or entity link from the parent site

vantixia.in does not link to tech.vantixia.in, and its Organization node does not declare the practice as a sub-organisation, so the new domain starts with no authority and no stated relationship.

The parent repository is read-only, so the change is proposed as a patch, not applied.

Read-only check of the parent: it does emit `"@id": "https://vantixia.in/#organization"` (Organization node on Home, referenced across 70 blocks) and `"@id": "https://vantixia.in/about/#rajnish-kumar"` (Person node on /about/, referenced across 67 blocks). Our references to both therefore resolve and are kept as @ids.

Resolution: Proposed patch written to `docs/parent-site-link.diff` (unified diff against the parent files): footer link "Vantixia Technologies (software engineering)" on every page that carries the shared footer, a short paragraph on /about/ naming the practice, a link on /services/secure-code-review/ and /services/web-app-pentest/, and `subOrganization` pointing at `https://tech.vantixia.in/#organization` in the parent Organization JSON-LD. Not applied; needs the owner to apply it in the parent repository.

---

## Medium

### 6. Descriptions outside 120 to 160 characters

engagements (176), about (165), services index (169), privacy (95), security-policy (81), terms (102).

Resolution: Applied. engagements, about and services index use the agreed wording. Legal descriptions rewritten to 120 to 160 characters using only what each page states.

### 7. Generic or over-long titles

engagements ("Engagement Models"), contact, services index and security-policy (63 characters).

Resolution: Applied. "Software Project Engagement Models", "Start a Software Project: Contact Vantixia Technologies", "Software Development Services, India" and "Report a Vulnerability", each with the brand suffix where it fits.

### 8. Service page H2s are generic

Every service page uses the same H2s ("What You Get", "How It Runs", "Security Built In"), so the headings carry no topic.

Resolution: Applied. H2s on all eight service pages now name the service (for example "What You Get From Web Application Development", "How a Web Application Project Runs", "Security Built Into Web Apps"). Markup classes unchanged, so the visual design is unchanged.

### 9. JSON-LD inconsistencies

Home has two nodes for the same business (`Organization` and a separate `ProfessionalService` `#service`); articles use `Article` rather than `BlogPosting`; the author Person `url` points at a fragment on one article; service breadcrumbs have no @id and are not referenced; Service nodes have no `areaServed`.

Resolution: Applied. Home has one node, `"@type": ["Organization", "ProfessionalService"]` at `https://tech.vantixia.in/#organization`, with `founder` Rajnish Kumar kept as the brief requires; the `#service` node is gone and no page references it. All three articles are `BlogPosting`. Person `url` is `https://vantixia.in/about/` everywhere. Each service page has a `BreadcrumbList` with an @id, referenced through `breadcrumb` from a new `WebPage` node (which is `about` the Service), and every Service node (service pages and the services index) has `areaServed: "IN"`. Organization stubs on inner pages use the same type pair as Home. No offers, ratings or parent `sameAs` were added.

### 10. Duplicate content risk against vantixia.in

The secure-code-review page's bug-class list overlaps the parent's "What we hunt in your code" list, and "Read the CVE write-ups on vantixia.in" points at /about/ rather than the research index.

Resolution: Applied. The section is rewritten around delivery (scope, fix in a pull request, retest, handover), the bug-class list is shortened to one line, and the page links to the parent's secure code review page for depth. A script compared every sentence on our page against the parent's secure-code-review and web-app-pentest pages: no verbatim sentence. The CVE link now points at https://vantixia.in/research/.

### 11. FAQ questions duplicated between /faq/ and service pages

Resolution: Applied. Two questions were duplicated: "Will You Build in Our Existing Stack?" (web-apps) is now "Will You Work in the Web Framework We Already Use?", and "Should We Build Native or Cross-platform?" (mobile-apps) is now "How Do You Choose Between Native and Cross-platform for Our App?", each with a page-specific answer. /faq/ is unchanged. A script confirmed no service-page question repeats a /faq/ question and that every FAQPage JSON-LD block matches its visible questions and answers.

### 12. Social previews

Every page shares one OG image whose headline is the Home hero; articles have no per-article image and lack `article:modified_time`, `article:section` and `article:tag`; `article:author` is a name, not a URL.

Resolution: Applied. `img/og-generic.png` (1200x630, brand and footer line, no headline) is used on inner pages; each article has its own OG image with its title (`img/og-threat-modelling-new-web-app.png`, `img/og-pre-release-security-review.png`, `img/og-shipping-llm-features-safely.png`), rendered by `scripts/og-image.mjs` (which now also re-renders `og-default.png` for Home from the same template). Articles carry `article:modified_time`, `article:section` and one `article:tag` per topic; `article:author` is https://vantixia.in/about/.

### 13. Font swap shift and unminified CSS

Newsreader and Instrument Sans swap from Georgia and Segoe UI with different metrics, shifting headline and body text. The 3,400-line stylesheet ships with comments and indentation.

Resolution: Applied. Metric-adjusted fallback faces ("Newsreader Fallback" on Georgia, "Instrument Sans Fallback" on Arial) with `size-adjust`, `ascent-override`, `descent-override` and `line-gap-override` sit in the font stacks. `scripts/build-site.mjs` now minifies `_site/css/*.css` (comments stripped, whitespace collapsed, strings and `url()` preserved, zero dependencies); screenshots of the source and the minified build were compared pixel for pixel.

---

## Low

### 14. Sitemap dates and feed image

All `lastmod` values are the build date, and the feed `<image>` uses a 157 px wide mark (RSS allows at most 144).

Resolution: Applied. Articles carry `2026-12-10`, other pages the date they last changed (`2026-12-11`). The channel `<image>` was dropped.

### 15. Heading outline noise

Footer column labels and the article "On this page" label are `h2`s, so every page's outline ends with footer headings and articles open with a TOC heading before the content.

Resolution: Applied. Footer labels are `<p class="site-footer__label">` with the `nav` still labelled through `aria-labelledby`; the contact column is a labelled `role="group"`; the TOC label (articles and the three legal pages) is a `<p>` referenced by the TOC `nav`. Styles unchanged.

### 16. Lint does not guard SEO basics

Resolution: Applied. `scripts/lint-site.mjs` now fails when a `<title>` exceeds 60 characters, when a meta description is outside 120 to 160 characters (404 exempt), when canonical and `og:url` differ, or when an `og:image` file does not exist.
