# The Thoughtful Feed — Vercel Inquiry Forms Design

**Date:** 2026-07-19  
**Status:** Approved in conversation; awaiting written-spec review

## 1. Objective

Replace the website's mailto-only inquiry actions with three tailored, accessible forms for schools, funders and partners, and collaborators. Persist every valid inquiry in a Vercel Marketplace Neon Postgres database before attempting an email notification to `zahy@sas.upenn.edu`.

The forms must feel native to the approved Spatial Signal system, preserve every current route and factual limitation, and retain the public site's strict boundary against collecting student data.

## 2. Approved Architecture

Use one reusable, configuration-driven client form with three explicit audience contracts. All submissions go to one same-origin Next.js Route Handler. The handler validates and normalizes the payload, applies abuse controls, persists through a dependency-injected repository, and then attempts notification through a separate email adapter.

Use:

- Native Next.js App Router as the Vercel runtime and deployment target.
- Vercel Marketplace Neon Postgres for durable structured storage.
- Drizzle ORM with `pg-core` and the Neon serverless HTTP driver.
- A lazy `getDb()` initializer so builds remain safe before environment variables are injected.
- Resend for server-side notification email.
- Existing Base UI-backed shadcn components and Spatial Signal tokens for the form interface.

Do not use client-side database credentials, direct browser-to-database writes, generic Card composition, Radix, or a third-party hosted form page.

## 3. Route and Action Placement

The website keeps all eight existing public route URLs.

- `/schools#inquiry` contains the school inquiry form.
- `/partners#inquiry` contains the funder and partner inquiry form.
- `/contact#collaborate` contains the collaborator “Introduce yourself” form.
- `/contact` remains the three-pathway directory. Its school and partner pathways link to the corresponding embedded forms; its collaborator pathway leads to the form on the same page.
- Existing school actions across the homepage, Curriculum, Schools, and FAQ resolve to `/schools#inquiry`.
- Existing partner actions across the homepage, Partners, Impact, and FAQ resolve to `/partners#inquiry`.
- Existing “Introduce yourself,” collaborator, and general expertise actions resolve to `/contact#collaborate`.
- The persistent header action continues to open `/contact`, where visitors choose the correct pathway.

No modal form is introduced. Forms appear in normal document flow with stable anchors, so deep links, keyboard navigation, browser history, and screen-reader landmarks behave predictably.

## 4. Form Contracts

### 4.1 Shared fields

All three forms collect only adult or professional inquiry details:

- Full name — required, 2–120 characters.
- Professional role — required, 2–120 characters.
- Work email — required, normalized to lowercase, maximum 254 characters.
- Organization — required for schools and partners; optional for collaborators; maximum 180 characters.
- Location — optional, maximum 180 characters.
- Message — optional, maximum 2,000 characters.
- Response consent — required: “You may use these details to respond to this inquiry.”

Each form includes a visible privacy note stating that visitors must not submit student names, responses, profiles, account details, social-media information, or other student data.

### 4.2 School inquiry

Contextual organization label: “School or district.”

Additional fields:

- Relevant grade bands — at least one of Grades 4–5, Grades 6–8, and Grades 9–12.
- Area of interest — one of founding-school pilot, workshop, curriculum conversation, or general conversation.

The form's accessible name is “School inquiry.” Its submit action is “Send school inquiry.”

### 4.3 Funder and partner inquiry

Contextual organization label: “Organization.”

Additional field:

- Support interest — one of funding, research and evaluation, implementation connections, strategic collaboration, or general conversation.

The form's accessible name is “Funder and partner inquiry.” Its submit action is “Send partnership inquiry.”

### 4.4 Collaborator inquiry

Contextual organization label: “Organization, if applicable.”

Additional field:

- Area of expertise — one of curriculum design, education, research and evaluation, youth well-being and online safety, facilitation, advising, or another relevant specialty.

The form's accessible name is “Collaborator inquiry.” Its submit action is “Introduce yourself.”

## 5. Interface and Visual Behavior

Use a shared `InquiryForm` client island configured by a typed audience definition. Keep the surrounding pages server-rendered.

The form uses ruled field groups, flat inputs, current Signal colors only for existing semantic accents, 2px-or-smaller radii, visible labels, concise supporting copy, and the existing focus-ring language. It does not use gradients, shadows, translucent panels, generic cards, or editorial decoration.

Before adding new shadcn source, preview CLI diffs. Add only the Base UI-compatible primitives needed for form semantics, expected to be `Field`, `Input`, `Textarea`, `Select`, and `Checkbox`; retain the existing `Button`. Native form structure remains appropriate where a primitive adds no semantic value.

Behavior requirements:

- Browser constraints provide immediate basic feedback, but the server remains authoritative.
- A failed submission preserves all entered values.
- Server field errors are associated with the correct controls and summarized accessibly.
- The first invalid control receives focus after a validation response.
- The submit button exposes a pending state and prevents duplicate clicks while the request is active.
- Network, throttling, and storage errors use recoverable messages and never erase the form.
- A stored inquiry replaces the form with a focused success state and a clear next-step message.
- `aria-live` communicates pending, error, and success changes without moving unrelated page content.
- Interaction transitions remain 120–180ms and stop under `prefers-reduced-motion`.

## 6. API Contract and Validation

Create `POST /api/inquiries` as the sole browser submission endpoint.

The JSON request uses a discriminated `kind` value: `school`, `partner`, or `collaborator`. It also includes the relevant fields, a hidden honeypot value, and a client-generated form start time.

Responses:

- `201` — inquiry stored; returns a non-sensitive reference and success message.
- `400` — invalid payload; returns typed field errors.
- `403` — failed same-origin request check.
- `413` — payload exceeds the accepted request size.
- `429` — short-window submission threshold exceeded.
- `503` — durable storage unavailable; returns a recoverable form error.

The handler must:

1. Require JSON and reject oversized bodies.
2. Enforce same-origin submission in production.
3. Treat a populated honeypot as spam without storing or notifying.
4. Reject completion times below 1.5 seconds.
5. Normalize and validate all values on the server.
6. Allow no more than three stored inquiries per normalized email within one hour.
7. Store the valid inquiry before invoking notification.
8. Return success when storage succeeds even if notification fails.
9. Avoid logging payloads or personal data.

## 7. Database Contract

Create one `inquiries` table through a committed Drizzle migration.

Columns:

- `id` — UUID primary key with a database-generated default.
- `kind` — school, partner, or collaborator.
- `name` — normalized text.
- `role` — normalized text.
- `email` — normalized lowercase text.
- `organization` — text, empty only for collaborators.
- `location` — optional text.
- `grade_bands` — Postgres text array, empty outside school inquiries.
- `interest` — the normalized audience-specific option value.
- `message` — optional text.
- `consent` — required boolean.
- `notification_status` — pending, sent, failed, or not configured.
- `created_at` — timezone-aware creation timestamp generated by the database.

Index normalized email with creation time to support throttling. Do not store student data, IP addresses, browser fingerprints, tracking identifiers, form start time, or the honeypot value.

Database access remains behind an `InquiryRepository` interface. Validation and workflow tests use injected fakes rather than a live production database.

## 8. Notification Contract

After a successful insert, notify `INQUIRY_TO_EMAIL`, defaulting to `zahy@sas.upenn.edu`, through Resend.

The plain-text message includes the inquiry reference, audience, submitted professional details, interest, and message. Set `replyTo` to the submitter's email. The sender comes only from the server-side `INQUIRY_FROM_EMAIL` environment variable and must use a Resend-verified domain before production notification is described as active.

Notification status is updated independently:

- `sent` after Resend confirms acceptance.
- `failed` when an attempted notification throws or is rejected.
- `not_configured` when required email configuration is absent.

A notification failure never deletes the inquiry or changes the visitor's stored-success response.

## 9. Privacy and Security Boundaries

- Collect only the information needed to respond to an adult or professional inquiry.
- Never solicit or store student names, student responses, profiles, progress, social-media data, or account credentials.
- Never store IP addresses or introduce analytics as part of this work.
- Keep Neon and Resend credentials server-only.
- Use parameterized Drizzle queries; never compose SQL from input strings.
- Apply length limits before persistence or notification.
- Escape all submitted content through normal React/text-email rendering; no submitted HTML is rendered.
- Do not add file uploads, accounts, an admin portal, or public inquiry lookup.
- Use Vercel logs only for operational status and error identifiers, not inquiry content.

## 10. Vercel Runtime and Provisioning

Make native Next.js the production and local application runtime for this branch:

- Standardize `dev`, `build`, and `start` on Next.js commands.
- Remove Vinext/Cloudflare-only production bindings and dependencies when no longer referenced.
- Preserve all route URLs, server-first rendering, client-island boundaries, and existing visual behavior.
- Keep browser and rendered-route coverage equivalent after the runtime migration.

Provisioning sequence:

1. Link or create the Vercel project for this repository.
2. Add Neon through the Vercel Marketplace so `DATABASE_URL` is injected into preview and production environments.
3. Pull development environment values into an ignored `.env.local` only when local live-database verification is required.
4. Generate and inspect the Drizzle migration, then apply it to the intended Neon database.
5. Configure `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, and `INQUIRY_TO_EMAIL` in Vercel.
6. Deploy a preview, run one consented smoke inquiry, confirm the row and email delivery, then remove the smoke row if it is clearly marked test data.

If Vercel or a Marketplace provider requires account-owner acceptance, billing confirmation, or sending-domain verification, pause only at that external authorization step and preserve all completed local work.

## 11. Testing and Acceptance

### Unit and component coverage

- Validation for all three audience contracts and normalization rules.
- Rejection of invalid options, missing consent, impossible completion time, and excessive lengths; presence of the approved student-data warning on every form.
- Workflow ordering: store before notify.
- Notification failure after storage still returns success and records `failed`.
- Database failure returns `503` and never claims receipt.
- Same-origin, honeypot, payload-size, and email-throttle controls.
- Each form submits the correct discriminated payload.
- Field errors preserve values, remain associated with controls, and move focus correctly.
- Pending and success states are announced accessibly.

### Build and browser coverage

- `npm run test:unit`
- `npm run lint`
- `npm run build`
- `npm test`
- Responsive Playwright coverage at 1440×900, 768×1024, and 390×844.
- Keyboard-only completion for every form type.
- Reduced-motion behavior and 44px mobile targets.
- No horizontal overflow, console errors, Radix imports, Card composition, client database import, or leaked environment values.

### Production acceptance

The work is deployment-ready only when:

1. All local gates pass with zero warnings attributable to application code.
2. The Vercel preview builds with the native Next.js runtime.
3. Neon migration status is current.
4. One deliberate smoke inquiry is durably stored.
5. The corresponding notification reaches `zahy@sas.upenn.edu` from a verified sender.
6. The public form copy continues to prohibit student data and makes no new program-impact claim.

## 12. Out of Scope

- Student-facing forms or student response collection.
- Authentication, an administrator dashboard, CRM synchronization, or public inquiry lookup.
- File uploads or attachments.
- Automated submitter confirmation emails.
- Analytics, advertising pixels, browser fingerprinting, or IP-based profiling.
- New curriculum, partner, team, evidence, or impact claims.
- Automatic production deployment or domain changes beyond the explicit deployment step approved by the user.
