---
title: "Security Policy"
slug: security-policy
description: "How to report a vulnerability in tech.vantixia.in, and what happens after you do."
lastUpdated: "TODO(rajnish): set the effective date on publication"
---

> **Draft adapted from vantixia.in policies; owner must review before publishing.**

# Security Policy

How to report a vulnerability in our website, and what happens after you do.

**Last updated:** TODO(rajnish): effective date.

Vantixia Technologies welcomes reports from security researchers who find a vulnerability in this website. This page explains what is in scope, how to report it, and what you can expect from us. It is referenced from our security.txt file at `https://tech.vantixia.in/.well-known/security.txt`.

TODO(rajnish): confirm the security.txt `Policy:` field should point to `https://tech.vantixia.in/security-policy/` (the brand notes currently suggest reusing the vantixia.in policy URL).

## 01 No Bug Bounty

Vantixia Technologies does not run a bug bounty programme and does not pay for reports. We still read every report, and we are grateful for the time researchers put into helping us stay secure.

## 02 Scope

In scope:

- The website at tech.vantixia.in and the pages and files it serves.

Out of scope:

- vantixia.in, which has its own [security policy](https://vantixia.in/security-policy/). Report issues there under that policy.
- Third-party services the website uses, such as EmailJS (contact form delivery), cal.com (scheduling), and our email and hosting providers. Please report those issues to the provider directly.
- Software we build for clients, and any client systems. Never test a client system on the basis of this policy; contact the client directly.
- Our social media and code hosting accounts.
- Denial-of-service, spam (including automated submissions to the contact form), social engineering of any person, and physical attacks.
- Reports without a demonstrated security impact, such as unvalidated scanner output, missing best-practice headers on their own, or self-XSS.

TODO(rajnish): confirm the hosting provider to name here (planned: GitHub Pages).

## 03 How to Report

Email **info@vantixia.in** with "Security report" in the subject line. Please include:

- The affected URL or component.
- A description of the vulnerability and its impact.
- Step-by-step instructions to reproduce it, with a proof of concept where possible.
- How we can contact you for follow-up questions.

Please do not submit vulnerability details through the website's contact form.

## 04 Rules for Testing

- Use only the minimum access needed to demonstrate the issue. Do not view, change or delete data that is not yours.
- If you encounter personal data, stop, and include that fact in your report.
- Do not run high-volume automated scans or anything that degrades the service for other visitors.
- Give us a reasonable time to fix the issue before you disclose it publicly, and coordinate the disclosure with us.

## 05 What to Expect

- We will acknowledge your report within 2 business days.
- We will tell you whether we can reproduce the issue and keep you informed while we fix it.
- We will let you know when the issue is resolved so disclosure can be coordinated.

TODO(rajnish): confirm the 2 business day acknowledgement commitment also applies to this Site.

## 06 Safe Harbour

If you make a good-faith effort to follow this policy, we will consider your research authorised, we will not pursue or support legal action against you for it, and if a third party takes action against you for activity that followed this policy, we will make it known that you acted in compliance with it.

TODO(rajnish): confirm the safe harbour wording is acceptable for the entity operating this Site.

If you are unsure whether something is allowed, ask us first at info@vantixia.in.
