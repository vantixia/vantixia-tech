---
title: "Threat Modelling a New Web App Before the First Commit"
slug: threat-modelling-new-web-app
description: "A lightweight threat modelling method for new web apps: assets, trust boundaries, data flows, STRIDE questions, abuse cases, tickets and tests."
date: 2026-12-10
author: Rajnish Kumar
readingTime: "8 min read"
tags:
  - threat modelling
  - secure design
  - web applications
  - STRIDE
relatedServices:
  - product-discovery
  - web-apps
  - apis-backends
  - secure-code-review
---

# Threat Modelling a New Web App Before the First Commit

Many security problems in a new product are decided before anyone writes vulnerable code: when someone sketches the architecture, picks an authentication approach, or agrees that "admins can see everything". By the time a penetration test finds the problem, fixing it means reworking a data model or API contract that other features now depend on.

Threat modelling catches those decisions while they are still cheap to change. It does not need a week of workshops or a specialist tool. For a new web app, a focused session of a couple of hours with the people who will build it is usually enough to produce a short list of real risks.

This article walks through the method we use at the start of a build. It has five steps:

1. List what you are protecting (assets).
2. Draw where trust changes (boundaries and data flows).
3. Ask structured questions at each boundary (STRIDE).
4. Write abuse cases alongside your user stories.
5. Turn every finding into a ticket, a test, or an accepted risk.

At the end there is a small worked example.

## Who Should Be in the Room

Keep it small. You want the person who owns the product decisions, the engineer who will own the backend, someone who understands the hosting and deployment setup, and one person whose job in the session is to ask awkward questions. If you are a founder commissioning the build, you should be there: half of the useful answers are business decisions ("should a cancelled user still be able to export their data?"), not technical ones.

Bring whatever exists: a rough architecture sketch, the main user journeys, and a list of third-party services you plan to use.

## Step 1: List Your Assets

An asset is anything an attacker would want, or anything whose loss would hurt you. Be concrete. "User data" is too vague to act on. Break it down:

- **Data:** personal details, payment references, uploaded files, messages, internal notes, audit logs.
- **Capabilities:** the ability to issue refunds, change another user's role, send email from your domain, trigger a payout.
- **Secrets:** API keys for payment and email providers, database credentials, signing keys for sessions or tokens.
- **Availability:** the booking flow during peak hours, the admin panel your support staff rely on.
- **Reputation and compliance:** anything that would trigger a breach notification or a regulator's interest.

For each asset, note who should be able to read it, who should be able to change it, and what happens if it leaks. Capabilities are the ones teams most often forget. An attacker rarely needs your database if they can call your refund endpoint.

## Step 2: Draw Trust Boundaries and Data Flows

Draw a simple diagram. Boxes for components (browser, mobile app, API, database, object storage, background workers, third-party services), arrows for data moving between them. Then draw dashed lines wherever the level of trust changes. Those dashed lines are trust boundaries, and they are where most of your risks will be.

Typical boundaries in a web app:

- Between the user's browser and your API (everything from the browser is attacker-controlled).
- Between your API and third-party services (webhooks arriving from a payment provider, for example).
- Between ordinary users and administrators.
- Between one tenant's data and another's, if the product serves multiple organisations.
- Between your application and the background jobs that process uploads or send email.

You do not need a formal notation. A whiteboard photo is fine. What matters is that every arrow crossing a dashed line gets examined in the next step.

## Step 3: Ask STRIDE Questions at Each Boundary

STRIDE is a mnemonic originally developed at Microsoft. It gives you six categories of threat, which you turn into questions for each data flow that crosses a boundary.

| Category | Question to ask |
|---|---|
| **S**poofing | Can someone pretend to be another user, another service, or a webhook sender? |
| **T**ampering | Can someone change data in transit or at rest that they should not, such as a price, a user ID, or a file? |
| **R**epudiation | If someone does something harmful, could we prove who did it and when? |
| **I**nformation disclosure | Can someone read data they should not, through the API, error messages, logs or storage URLs? |
| **D**enial of service | Can someone exhaust a resource, such as slots, emails, storage or compute, cheaply? |
| **E**levation of privilege | Can an ordinary user reach admin functions, or one tenant reach another's data? |

Work through the arrows one at a time. Write down every plausible answer, even if you think it is already handled, so it becomes something you verify rather than assume. Capture first, rank later.

## Step 4: Write Abuse Cases Next to User Stories

User stories describe what a legitimate user wants. Abuse cases describe what a malicious or careless user will try. Writing them in the same format makes them easy to drop into the backlog.

- "As a customer, I want to cancel my booking" becomes, as an abuse case, "As an attacker, I want to cancel someone else's booking by changing the booking ID in the request."
- "As a business owner, I want to invite staff by email" becomes "As an attacker, I want to use the invite feature to send phishing emails from your domain."

Good abuse cases are specific about the mechanism. "Hacker breaks in" is not useful. "User replays a discount code after it has been marked as used" is.

## Step 5: Turn Findings Into Tickets and Tests

A threat model that ends as a document nobody opens has failed. Every finding should leave the session as one of three things:

1. **A design change**, captured as a ticket before the related feature is built.
2. **A test**, ideally an automated one that fails if the control is removed later.
3. **An accepted risk**, with a named owner and a short reason, recorded where the team will see it again.

Rank findings by a simple question: how bad would this be, and how easy is it to do? A three-level scale (high, medium, low) is enough. Precise risk scores add little at this stage.

Security tests written from abuse cases are ordinary integration tests. For example, an authorisation check might look like this:

```ts
it("rejects cancelling another customer's booking", async () => {
  const alice = await createCustomer();
  const bob = await createCustomer();
  const booking = await createBooking({ owner: alice });

  const res = await api
    .as(bob)
    .post("/bookings/cancel")
    .send({ bookingId: booking.id });

  expect(res.status).toBe(404);
  expect(await getBooking(booking.id)).toMatchObject({ status: "confirmed" });
});
```

The second assertion matters: prove the state did not change, not just that an error came back.

## A Worked Example: A Booking App

*This example is illustrative. It describes a fictional, generic product, not a client or a real system.*

Imagine a small booking app. Businesses (a salon, a physiotherapy clinic) sign up, publish their services and opening hours, and customers book and pay a deposit online. Business staff manage bookings in a dashboard. Reminders go out by email.

### Assets

- Customer contact details and booking history.
- Business staff accounts, including the owner role that can add staff and issue refunds.
- The refund capability via the payment provider.
- Payment provider API keys and the webhook signing secret.
- Appointment availability (a slot taken by a fake booking is a slot lost).
- The ability to send email from the app's domain.

### Trust Boundaries

- Browser to API (customers and staff).
- Staff role to owner role within a business.
- Business A's data to Business B's data (multi-tenant).
- Payment provider webhooks to API.
- API to the email-sending worker.

### Selected STRIDE Findings

| Boundary | Category | Finding | Outcome |
|---|---|---|---|
| Browser to API | Elevation of privilege | Booking endpoints accept a `businessId` from the request body, so a staff member of one business could query another's bookings. | Design change: derive tenant from the authenticated session, never from the request. Add cross-tenant tests. |
| Webhooks to API | Spoofing | Anyone who finds the webhook URL could post a fake "payment succeeded" event. | Ticket: verify the provider's signature and reject unsigned or stale events. |
| Browser to API | Denial of service | Unauthenticated customers can hold slots without paying, so a script could block a whole day. | Ticket: short hold expiry, rate limit per IP and per email, deposit required to confirm. |
| Staff to owner | Repudiation | Refunds are not logged with the acting user. | Ticket: audit log for refunds and role changes, including actor, time and amount. |
| API to email worker | Tampering | Customer-supplied "notes" are inserted into reminder emails as HTML. | Ticket: escape output in templates; plain-text notes only. |
| Browser to API | Information disclosure | Error responses include stack traces in staging, and staging uses a copy of real data. | Ticket: staging uses synthetic data only, and stack traces are disabled outside local development. |

### Abuse Cases Added to the Backlog

- As an attacker, I book every slot for a competitor's salon using throwaway email addresses.
- As a departing staff member, I export the customer list before my access is removed.
- As an attacker, I sign up as a business and use the "invite customer" feature to send phishing emails.

Each of these became a ticket with acceptance criteria. Two became automated tests before the related features were built.

## Keeping the Model Alive

A threat model is a snapshot. Revisit it when:

- You add a new trust boundary (a new third-party integration, a public API, a mobile app).
- You add a new privileged capability (refunds, impersonation, bulk export).
- You change how authentication or tenancy works.

A lightweight habit: add two prompts to your feature template. What new asset or capability does this feature add? Which boundary does it cross? If both answers are "none", move on. If not, spend twenty minutes on steps 3 to 5 for that feature.

## Where to Start

If you are about to commission or begin a new build, block two hours, gather the people above, and work through the five steps with a whiteboard. You will come out with a backlog of security work that is specific to your product, and a set of tests that keep it honest as the code grows. If you would like an outside facilitator for that session, or a review of a model you have already drawn up, that is part of how we start projects.
