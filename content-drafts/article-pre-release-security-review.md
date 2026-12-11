---
title: "What a Pre-release Security Review Actually Checks"
slug: pre-release-security-review
description: "The checks we run between feature complete and live: auth, input handling, secrets, dependencies, configuration, logging and triage."
date: 2026-12-10
author: Rajnish Kumar
readingTime: "8 min read"
tags:
  - security review
  - release readiness
  - secure development
  - checklists
relatedServices:
  - secure-code-review
  - web-apps
  - apis-backends
  - cloud-devops
  - qa-automation
---

# What a Pre-release Security Review Actually Checks

There is a point in every project where the features are done, the demo works, and everyone wants to launch. That point is also the last cheap moment to find security problems. After launch, every fix competes with new features, customer requests and incident response.

A pre-release security review sits in that gap. It is not a full penetration test, and it is not a compliance audit. It is a focused, hands-on check of the code, configuration and running application, aimed at one question: is there anything here that would be embarrassing, expensive or dangerous to put in front of real users?

This article explains what that review covers, area by area, and what happens to the findings.

## Setting the Scope

A review without a clear scope either takes forever or misses the important parts. Before starting, agree in writing:

- **What is being released.** The whole product, or a set of new features? Which repositories, services and environments?
- **What it touches.** New endpoints, new roles, new third-party integrations, new data types (especially personal or payment data).
- **Where testing happens.** A staging environment that mirrors production, with synthetic data and test accounts for each role.
- **What is out of scope.** Third-party platforms you do not control, physical security, social engineering.
- **The release date and the bar for blocking it.** Agree up front which severity of finding stops a launch.

Access needed is usually read access to the code, a staging URL, test accounts for every role, and someone who can answer questions quickly. Reviews stall more often on missing test accounts than on anything technical.

## Authentication

We start with how users prove who they are, because a weakness here undermines everything else.

- Password storage uses a slow, salted algorithm designed for passwords (such as Argon2id, scrypt or bcrypt), never a plain hash.
- Login, signup and password reset have rate limiting and do not reveal whether an account exists.
- Password reset tokens are single-use, expire quickly and are invalidated when the password changes.
- Sessions are invalidated on logout and on password change, and session cookies set `Secure`, `HttpOnly` and an appropriate `SameSite` value.
- If tokens such as JWTs are used, the signature algorithm is fixed server-side, expiry is enforced, and there is a way to revoke them.
- Multi-factor authentication, where offered, cannot be bypassed by going straight to a later step of the login flow.
- OAuth and single sign-on flows validate `state` and redirect URIs exactly.

## Authorisation

In our experience this is the area where serious issues are most likely to hide in a new application, because each endpoint must get it right individually and automated scanners cannot tell what a user should or should not see.

- **Object-level checks.** For every endpoint that takes an ID, can user A read or change user B's object by changing that ID? We test this with two accounts on every relevant endpoint, not a sample.
- **Function-level checks.** Can an ordinary user call admin endpoints directly, even if the UI hides the buttons?
- **Tenant isolation.** In multi-tenant products, is the tenant derived from the authenticated session, never from a request parameter?
- **Mass assignment.** Can a user set fields they should not, such as `role`, `isVerified` or `price`, by adding them to a request body?
- **State and business rules.** Can a discount be applied twice, a cancelled order be refunded, or a step in a workflow be skipped?

A pattern worth checking in the code is whether authorisation is centralised or scattered. Scattered checks are where gaps appear.

## Input Handling and Output Encoding

- Database access uses parameterised queries or an ORM, with any raw SQL reviewed individually.
- User input is never passed to a shell, template engine, `eval` or deserialiser.
- Output is encoded for its context (HTML, attributes, JavaScript, URLs). Anything rendered as raw HTML is sanitised with a maintained library.
- File uploads check type and size server-side, store files outside the web root or in object storage with non-guessable names, and serve them with a safe `Content-Type` and `Content-Disposition`.
- Any feature that fetches a URL supplied by a user (link previews, webhooks, image imports) is protected against server-side request forgery, including requests to internal addresses and cloud metadata endpoints.
- Redirects after login or logout only go to allow-listed destinations.

## Secrets

- No secrets in the repository, including its history. We run a secret scanner across all commits, not just the current tree.
- No secrets in client-side code or mobile app bundles. Anything shipped to a browser or device is public.
- Production secrets live in a secrets manager or the platform's encrypted configuration, not in plain environment files on disk.
- Each environment has its own credentials, and staging cannot reach production data.
- Keys that were ever exposed, even briefly, have been rotated.

A quick check anyone can run before the review:

```bash
# Scan full git history for committed secrets
gitleaks detect --source . --log-opts="--all"
```

## Dependencies and Supply Chain

- Lockfiles are committed and used in builds, so what was tested is what ships.
- Known vulnerabilities in dependencies are reviewed, with attention to whether the vulnerable code is actually reachable rather than a blanket count.
- New or unfamiliar packages are checked for maintenance status, ownership and typosquatting risk.
- Build pipelines pin third-party actions and images to specific versions or digests, and pipeline secrets are scoped to the jobs that need them.
- Container base images are recent and minimal.

```bash
npm audit --omit=dev          # or: pip-audit, bundle audit, cargo audit
```

Tool output is a starting point. Part of the review is deciding which results matter for this application and which do not.

## Configuration

Many issues found before launch are not code bugs at all. They are settings.

- Debug modes, verbose error pages and stack traces are off in production.
- Admin panels, API documentation and health endpoints with internal detail are not publicly reachable, or are behind authentication.
- HTTPS is enforced, with HSTS set once you are confident in it.
- Security headers are present and sensible: a Content Security Policy, `X-Content-Type-Options: nosniff`, frame protection and a referrer policy.
- CORS allows only the origins that need access, and never reflects arbitrary origins with credentials.
- Cloud storage buckets are private by default, with public access granted deliberately and narrowly.
- Database and cache services are not exposed to the internet.
- Default credentials on any bundled tool or service have been changed.

## Logging and Monitoring

When something goes wrong after launch, logs decide whether you can work out what happened.

- Authentication events, permission changes, admin actions and payment events are logged with the acting user, time and source.
- Logs do not contain passwords, tokens, full card numbers or unnecessary personal data.
- Logs are stored somewhere an attacker who compromises the application cannot easily alter.
- Someone is alerted on obvious warning signs: spikes in failed logins, errors on authorisation checks, unusual admin activity.
- There is a written, even if short, plan for who does what if a security incident occurs.

## A Sample Checklist

A condensed version suitable for a release ticket:

| Area | Check | Status |
|---|---|---|
| Auth | Password hashing, reset flow, session invalidation, rate limits | |
| Authorisation | Two-account ID swap tests on every object endpoint | |
| Authorisation | Admin functions unreachable by normal users | |
| Input | No raw SQL or shell with user input; uploads validated | |
| Output | Context-aware encoding; sanitised HTML rendering | |
| SSRF | User-supplied URLs restricted | |
| Secrets | History scanned; none client-side; exposed keys rotated | |
| Dependencies | Lockfiles used; reachable vulnerabilities fixed | |
| Config | Debug off; headers set; CORS narrow; storage private | |
| Logging | Security events logged; no secrets in logs; alerts set | |

## How Findings Are Triaged and Fixed

A list of findings is only useful if it leads to the right fixes in the right order before the release date.

**Each finding includes** a description, the affected location, steps to reproduce, the impact in plain language, and a specific recommended fix. Where we can, we also suggest a test that would catch a regression.

**Severity** is based on what an attacker could actually do in this application, not on the generic rating of the bug class. An injection flaw on an internal admin page behind strong authentication is not the same as one on a public signup form.

**Triage** happens in a short call with the team:

1. **Blockers** (typically critical and high) are fixed before launch. No exceptions without an explicit, written decision by the product owner.
2. **Medium** findings get tickets with owners and dates, usually within the first weeks after launch.
3. **Low and informational** findings go into the backlog, or are accepted with a recorded reason.

**Retesting** closes the loop. Every blocker fix is retested against the original reproduction steps before the release goes ahead. A fix that has not been verified is just a change.

## What a Review Does Not Replace

A pre-release review is a snapshot of one release. It does not replace secure design at the start (see our article on threat modelling), code review on every pull request, or periodic penetration testing as the product grows. It works best as one checkpoint in a process that treats security as part of building software, not something bolted on at the end.

If you have a launch date coming up and want an independent review between "feature complete" and "live", get in touch and we can scope it around your release.
