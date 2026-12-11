// Single typed source for every string shown on tech.vantixia.in.
// Components must not hard-code copy; import from here.
// Rules for editors: no em or en dashes, British spelling, Title Case headings,
// no invented clients, numbers, people or proof. Only named human: Rajnish Kumar.
// Founder facts below are copied verbatim from vantixia.in (see docs/parent-brand-notes.md).

export type FloorNumber = '00' | '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08'

/** CSS custom property that carries the floor accent, defined in src/styles/tokens.css */
export type AccentToken =
  | '--accent-00'
  | '--accent-01'
  | '--accent-02'
  | '--accent-03'
  | '--accent-04'
  | '--accent-05'
  | '--accent-06'
  | '--accent-07'
  | '--accent-08'

export interface Hotspot {
  /** Visible label on the disclosure button and accessible name of the 3D target */
  label: string
  /** Text revealed on hover, tap or Enter */
  detail: string
}

export interface Capability {
  text: string
}

export interface ExternalLink {
  label: string
  href: string
}

export interface Floor {
  number: FloorNumber
  slug: string
  /** Section heading (h2, or h1 on the lobby) */
  name: string
  /** Short label for the lift panel */
  liftLabel: string
  accent: AccentToken
  /** Panel side on desktop; mobile always uses the bottom sheet */
  panelSide: 'left' | 'right'
  oneLine: string
  capabilities: readonly Capability[]
  hotspot: Hotspot
  link?: ExternalLink
}

export interface EngagementModel {
  id: 'fixed-scope' | 'dedicated-squad' | 'security-audit'
  name: string
  summary: string
  suits: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface Cve {
  product: string
  id: string
  title: string
  detail: string
  writeUp: ExternalLink
}

export interface Founder {
  name: 'Rajnish Kumar'
  /** Verbatim from vantixia.in/about */
  title: string
  /** Verbatim sentences selected from vantixia.in, not rewritten */
  bio: readonly string[]
  /** Verbatim founder aside from vantixia.in home page */
  credentialsLine: string
  cves: readonly Cve[]
  verify: ExternalLink
  links: readonly ExternalLink[]
}

export interface SiteMeta {
  title: string
  description: string
  canonical: string
  siteName: string
  locale: string
  og: {
    type: 'website'
    title: string
    description: string
    url: string
    image: string
    imageWidth: number
    imageHeight: number
    imageAlt: string
  }
  twitterCard: 'summary_large_image'
  /** Serialised into index.html as application/ld+json (data block, not script) */
  jsonLd: readonly Record<string, unknown>[]
}

export interface SiteContent {
  meta: SiteMeta
  skipLink: string
  wordmark: string
  nav: {
    ariaLabel: string
    liftAriaLabel: string
    primaryCta: string
    parentLink: ExternalLink
    currentFloorPrefix: string
  }
  loader: {
    line: string
    progressLabel: string
    ready: string
  }
  hero: {
    eyebrow: string
    headline: string
    sub: string
    scrollCue: string
  }
  floors: readonly Floor[]
  engagement: {
    heading: string
    intro: string
    models: readonly EngagementModel[]
  }
  founder: Founder
  faq: {
    heading: string
    items: readonly FaqItem[]
  }
  contact: {
    heading: string
    body: string
    primary: ExternalLink
    secondary: ExternalLink
    email: string
    responseNote: string
    location: string
  }
  footer: {
    tagline: string
    parentLine: ExternalLink
    legal: readonly ExternalLink[]
    copyright: string
  }
  modeNotice: {
    switchedToStatic: string
    dismiss: string
  }
}

const SITE_URL = 'https://tech.vantixia.in/'
const PARENT_URL = 'https://vantixia.in'
const EMAIL = 'info@vantixia.in'
// TODO(rajnish): parent site uses EmailJS; confirm mailto/cal.com is acceptable
const MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent('New project enquiry (tech.vantixia.in)')}`
const BOOKING_URL = 'https://cal.com/vantixia/scoping-call-vantixia'
// TODO(rajnish): the cal.com event is the security scoping call; confirm it is fine for software projects or provide a separate event link.

export const site = {
  meta: {
    title: 'Vantixia Technologies: Software Built and Broken Before It Ships',
    description:
      'Vantixia Technologies builds web apps, mobile apps, APIs, AI integrations and cloud pipelines, then has security researchers attack them before release. The engineering practice of Vantixia.',
    canonical: SITE_URL,
    siteName: 'Vantixia Technologies',
    locale: 'en_IN',
    og: {
      type: 'website',
      title: 'Vantixia Technologies: Software Built and Broken Before It Ships',
      description:
        'Engineers build it. Security researchers break it. Then it ships. Take the lift through how a project moves from idea to production.',
      url: SITE_URL,
      image: `${SITE_URL}og/og-tech.jpg`,
      imageWidth: 1200,
      imageHeight: 630,
      imageAlt: 'Cutaway illustration of the Vantixia Technologies virtual studio tower at dusk',
    },
    twitterCard: 'summary_large_image',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${SITE_URL}#organization`,
        name: 'Vantixia Technologies',
        // TODO(rajnish): legal entity for the tech arm? Parent legalName is "Vantixia Cybersecurity".
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}img/vantixia-mark.png`,
          width: 157,
          height: 120,
        },
        email: EMAIL,
        address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
        parentOrganization: { '@id': `${PARENT_URL}/#organization`, url: `${PARENT_URL}/` },
        founder: {
          '@type': 'Person',
          '@id': `${PARENT_URL}/about/#rajnish-kumar`,
          name: 'Rajnish Kumar',
          url: `${PARENT_URL}/about/`,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'ProfessionalService',
        '@id': `${SITE_URL}#service`,
        name: 'Vantixia Technologies',
        url: SITE_URL,
        email: EMAIL,
        image: `${SITE_URL}og/og-tech.jpg`,
        address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
        parentOrganization: { '@id': `${PARENT_URL}/#organization` },
        provider: { '@id': `${SITE_URL}#organization` },
        founder: { '@id': `${PARENT_URL}/about/#rajnish-kumar`, name: 'Rajnish Kumar' },
        serviceType: [
          'Web Application Development',
          'Mobile App Development',
          'API and Backend Development',
          'AI and LLM Integration',
          'Cloud and DevOps',
          'QA Automation',
          'Secure Code Review',
          'Pre-Release Penetration Testing',
        ],
        // TODO(rajnish): add areaServed? Parent lists US, GB, EU, AU, AE, IN for security work.
      },
    ],
  },

  skipLink: 'Skip to content',
  wordmark: 'VANTIXIA TECHNOLOGIES',

  nav: {
    ariaLabel: 'Site',
    liftAriaLabel: 'Floors',
    primaryCta: 'Start a Project',
    parentLink: { label: 'Vantixia Cybersecurity', href: `${PARENT_URL}/` },
    currentFloorPrefix: 'Floor',
  },

  loader: {
    line: 'Building the tower, one discipline per floor.',
    progressLabel: 'Loading the studio',
    ready: 'Scroll to take the lift',
  },

  hero: {
    eyebrow: 'Floor 00 / Lobby',
    headline: 'Software built by engineers and broken by security researchers before it ships.',
    sub: 'Vantixia Technologies is the engineering practice of Vantixia, a founder-led offensive security firm. This tower is a virtual studio: a model of how a project moves through our disciplines, from first sketch to a secured release.',
    scrollCue: 'Scroll to take the lift',
  },

  floors: [
    {
      number: '00',
      slug: 'lobby',
      name: 'Lobby',
      liftLabel: 'Lobby',
      accent: '--accent-00',
      panelSide: 'left',
      oneLine:
        'One practice builds your software; the offensive security practice next door attacks it before your users see it.',
      capabilities: [
        { text: 'Web and mobile apps' },
        { text: 'APIs, backends and AI integration' },
        { text: 'Cloud, DevOps and QA automation' },
        { text: 'Secure code review and pre-release pentest' },
      ],
      hotspot: {
        label: 'Logo wall',
        detail: 'Two practices, one building. Vantixia tests software for a living; this side writes it.',
      },
    },
    {
      number: '01',
      slug: 'product-design',
      name: 'Product and Design Studio',
      liftLabel: 'Product and Design',
      accent: '--accent-01',
      panelSide: 'right',
      oneLine: 'We turn a loose idea into a scoped, testable plan before anyone writes production code.',
      capabilities: [
        { text: 'Discovery workshops and written scope' },
        { text: 'User flows and information architecture' },
        { text: 'Clickable prototypes you can put in front of users' },
        { text: 'Threat modelling from the first sketch' },
      ],
      hotspot: {
        label: 'Sticky note wall',
        detail: 'Each note is a user outcome. It moves to development only with an acceptance check written beside it.',
      },
    },
    {
      number: '02',
      slug: 'development',
      name: 'Development Floor',
      liftLabel: 'Development',
      accent: '--accent-02',
      panelSide: 'left',
      oneLine: 'Engineers ship the product in small, reviewed increments you can see working every week.',
      capabilities: [
        { text: 'Web apps and dashboards' },
        { text: 'iOS and Android apps' },
        { text: 'APIs, backends and integrations' },
        { text: 'AI and LLM features with guardrails' },
      ],
      hotspot: {
        label: 'Code monitors',
        detail: 'Every change lands through a pull request. Anything touching auth, payments or data access gets a security reviewer.',
      },
    },
    {
      number: '03',
      slug: 'qa-lab',
      name: 'QA Lab',
      liftLabel: 'QA Lab',
      accent: '--accent-03',
      panelSide: 'right',
      oneLine: 'We prove the software behaves before it reaches anyone who depends on it.',
      capabilities: [
        { text: 'Automated unit, integration and end-to-end suites' },
        { text: 'Performance and load testing' },
        { text: 'Regression runs on every merge' },
        { text: 'Device and browser coverage' },
      ],
      hotspot: {
        label: 'Test board',
        detail: 'Tiles turn from amber to green as suites pass in CI. A release waits until the board is green.',
      },
    },
    {
      number: '04',
      slug: 'security',
      name: 'Security Operations',
      liftLabel: 'Security',
      accent: '--accent-04',
      panelSide: 'left',
      oneLine:
        'Security researchers attack the build the way a real adversary would, then we fix what they find before release.',
      capabilities: [
        { text: 'Secure development lifecycle' },
        { text: 'Secure source code review' },
        { text: 'Pre-release web, API and mobile pentest' },
        { text: 'AI and LLM abuse testing' },
      ],
      hotspot: {
        label: 'Threat map table',
        detail: 'Findings come back as reproducible issues, fixed in code and retested before the release is signed off.',
      },
      link: { label: 'Visit Vantixia Cybersecurity', href: `${PARENT_URL}/` },
    },
    {
      number: '05',
      slug: 'devops-cloud',
      name: 'DevOps and Cloud',
      liftLabel: 'DevOps and Cloud',
      accent: '--accent-05',
      panelSide: 'right',
      oneLine: 'We make releases boring: repeatable pipelines, infrastructure as code and systems you can watch.',
      capabilities: [
        { text: 'CI/CD pipelines' },
        { text: 'Infrastructure as code' },
        { text: 'Observability, logs and alerting' },
        { text: 'Cloud configuration hardening' },
      ],
      hotspot: {
        label: 'Pipeline conveyor',
        detail: 'Each build cube is versioned, scanned for vulnerable dependencies and deployed by the pipeline, never by hand.',
      },
    },
    {
      number: '06',
      slug: 'people',
      name: 'People and Culture',
      liftLabel: 'People and Culture',
      accent: '--accent-06',
      panelSide: 'left',
      oneLine: 'How we work with you: plain updates, shared tools and an engagement shaped to the job.',
      capabilities: [
        { text: 'Fixed scope project' },
        { text: 'Dedicated squad' },
        { text: 'Security-first audit of an existing codebase' },
      ],
      hotspot: {
        label: 'Role board',
        detail: 'The cards name disciplines, not people. Each engagement draws on the disciplines the work needs.',
      },
    },
    {
      number: '07',
      slug: 'founder',
      name: "Founder's Office",
      liftLabel: "Founder's Office",
      accent: '--accent-07',
      panelSide: 'right',
      // TODO(rajnish): confirm how you are involved in software engagements; this line avoids claiming more than the parent site states.
      oneLine: 'The practice is led by Rajnish Kumar, Founder and Lead Security Consultant.',
      capabilities: [
        { text: 'CVE-2026-100682: Budibase, arbitrary file write to RCE' },
        { text: 'CVE-2026-109962: Froxlor, missing authorisation in the API' },
        { text: 'CVE-2026-124428: Craft CMS, arbitrary SVG file read' },
      ],
      hotspot: {
        label: 'Certificate wall',
        detail: 'Nine offensive security certifications, seven published CVEs and 10+ hall-of-fame recognitions.',
      },
      link: { label: 'Verify on GCVE', href: 'https://db.gcve.eu/credits/dreamer1eh' },
    },
    {
      number: '08',
      slug: 'rooftop',
      name: 'Rooftop',
      liftLabel: 'Rooftop',
      accent: '--accent-08',
      panelSide: 'left',
      oneLine: 'The project leaves the roof shipped, secured and running. Tell us what you are building.',
      capabilities: [
        { text: 'Email the brief to info@vantixia.in' },
        { text: 'Book a scoping call' },
        { text: 'Get a written scope back' },
      ],
      hotspot: {
        label: 'Antenna',
        // Verbatim from vantixia.in/contact. TODO(rajnish): confirm the same reply time applies to software enquiries.
        detail: 'We reply within one business day.',
      },
    },
  ],

  engagement: {
    heading: 'Engagement Models',
    intro: 'Pick the shape that fits the work. Every model includes a security review before release.',
    // TODO(rajnish): confirm every model includes a pre-release security review, as stated in the intro.
    models: [
      {
        id: 'fixed-scope',
        name: 'Fixed Scope Project',
        summary: 'A written scope, agreed milestones and a fixed quote. We build to the scope and change it only in writing.',
        suits: 'A defined product, feature or integration with a clear finish line.',
      },
      {
        id: 'dedicated-squad',
        name: 'Dedicated Squad',
        summary: 'A small cross-discipline squad working inside your backlog, rituals and tools, with security review built into the cadence.',
        suits: 'An ongoing roadmap where priorities move week to week.',
      },
      {
        id: 'security-audit',
        name: 'Security-First Codebase Audit',
        summary: 'We review an existing codebase and its deployment, attack it where it matters and hand back a prioritised fix plan, or fix it with you.',
        suits: 'Software you already run, inherited code or a product heading into a funding or customer review.',
      },
    ],
  },

  founder: {
    name: 'Rajnish Kumar',
    title: 'Founder and Lead Security Consultant',
    bio: [
      'Rajnish is an offensive security specialist focused on AI and LLM systems, with deep experience in web application and API security.',
    ],
    credentialsLine:
      'Nine offensive security certifications, seven published CVEs and 10+ hall-of-fame recognitions.',
    // TODO(rajnish): list certification names? The parent site publishes the count only.
    // Parent updated to seven CVEs on 2026-12-10; the full list is in parent-brand-notes.md section 2.4.
    cves: [
      {
        product: 'Budibase',
        id: 'CVE-2026-100682',
        title: 'Arbitrary file write to RCE',
        detail:
          'A symlink-following ZIP extraction in the PWA icon upload let a BUILDER-role user write files as root and reach remote code execution.',
        writeUp: {
          label: 'Read the Budibase write-up',
          href: 'https://vantixia.in/research/cve-2026-100682-budibase-arbitrary-file-write-rce/',
        },
      },
      {
        product: 'Froxlor',
        id: 'CVE-2026-109962',
        title: 'Missing authorisation in the API',
        detail:
          'MySQL server and cronjob API reads checked only for an admin-type account, so resellers could read admin-only server configuration.',
        writeUp: {
          label: 'Read the Froxlor write-up',
          href: 'https://vantixia.in/research/cve-2026-109962-froxlor-reseller-missing-authorization/',
        },
      },
      {
        product: 'Craft CMS',
        id: 'CVE-2026-124428',
        title: 'Arbitrary SVG file read',
        detail:
          'The app/icon-svg action resolved aliases and absolute paths, so any control panel user could read SVG-content files from anywhere on the server.',
        writeUp: {
          label: 'Read the Craft CMS write-up',
          href: 'https://vantixia.in/research/cve-2026-124428-craft-cms-icon-svg-arbitrary-file-read/',
        },
      },
    ],
    verify: { label: 'Verify on GCVE', href: 'https://db.gcve.eu/credits/dreamer1eh' },
    links: [
      { label: 'View LinkedIn profile', href: 'https://www.linkedin.com/in/rajnish-kumar-eh/' },
      { label: 'Personal research site', href: 'https://iehdreamer.in/' },
      { label: 'Who tests your system', href: `${PARENT_URL}/about/` },
    ],
  },

  faq: {
    heading: 'Questions Buyers Ask',
    items: [
      {
        id: 'process',
        question: 'What does your process look like?',
        answer:
          'Scoping call, written scope, then build in short reviewed increments with a working demo at each milestone. QA runs throughout, and every release passes a security review and pre-release pentest before it ships.',
      },
      {
        id: 'timelines',
        question: 'How long does a project take?',
        answer:
          'It depends on scope. A focused feature or integration usually takes weeks; a new product or platform usually takes months. The written scope carries the real estimate and the milestones, before you commit.',
      },
      {
        id: 'ip',
        question: 'Who owns the code and IP?',
        // TODO(rajnish): confirm IP and licensing terms match your contract template.
        answer:
          'You do. Once invoices are settled, the code, designs and documentation we produce for you are yours, in your repositories, under your accounts.',
      },
      {
        id: 'stack',
        question: 'Which stack do you use?',
        // TODO(rajnish): name your preferred languages and frameworks if you want them listed.
        answer:
          'Where you already have a sound stack, we work in it. Where you are starting fresh, we recommend mainstream, well-supported tools your future hires will know, and explain the trade-offs in the scope.',
      },
      {
        id: 'security',
        question: 'How is security handled?',
        answer:
          'From the first sketch. We threat model during design, review security-sensitive code as it lands, scan dependencies in the pipeline and pentest the build before release, with help from the offensive security practice at Vantixia.',
      },
      {
        id: 'start',
        question: 'How do we start?',
        answer:
          'Email info@vantixia.in with what you are building, or book a scoping call. You get a written scope with milestones and a quote to review before any work begins.',
      },
    ],
  },

  contact: {
    heading: 'Start a Project',
    body: 'Tell us what you are building, who uses it and what it has to survive. A short paragraph is enough to begin.',
    primary: { label: 'Start a Project', href: MAILTO },
    secondary: { label: 'Book a Scoping Call', href: BOOKING_URL },
    email: EMAIL,
    // Verbatim from vantixia.in/contact. TODO(rajnish): confirm for software enquiries.
    responseNote: 'We reply within one business day.',
    // Verbatim from vantixia.in.
    location: 'Based in Delhi, India (IST, UTC+5:30). Overlaps Gulf business hours, AEST mornings and European mornings.',
  },

  footer: {
    tagline: 'Engineers build it. Security researchers break it. Then it ships.',
    parentLine: { label: 'A practice of Vantixia', href: `${PARENT_URL}/` },
    // TODO(rajnish): parent privacy, terms and security policy pages are written for Vantixia Cybersecurity; confirm they cover this site.
    // TODO(rajnish): parent footer shows "MSME registered (Udyam) · GST registered"; confirm whether it applies to the tech arm before adding it.
    legal: [
      { label: 'Privacy', href: `${PARENT_URL}/privacy/` },
      { label: 'Terms', href: `${PARENT_URL}/terms/` },
      { label: 'Security Policy', href: `${PARENT_URL}/security-policy/` },
    ],
    copyright: 'VANTIXIA TECHNOLOGIES. All rights reserved.',
  },

  modeNotice: {
    switchedToStatic: 'Switched to the lightweight view for smoother scrolling.',
    dismiss: 'Dismiss',
  },
} as const satisfies SiteContent
