# The Thoughtful Feed

The Thoughtful Feed is a native Next.js application, deployed on Vercel. It
uses Drizzle with Neon Postgres for application data and has planned,
configurable support for inquiry email delivery through Resend. Inquiry email
is delivered only when a verified Resend sender and the required delivery
configuration are supplied.

## Prerequisites

- Node.js `>=22.13.0`
- A Neon Postgres database for database-backed features

## Quick start

```bash
npm install
npm run dev
```

## Environment

Create `.env.local` with the values required for the features you use. These
are the exact environment variable names to configure in Vercel:

```bash
DATABASE_URL=
RESEND_API_KEY=
INQUIRY_FROM_EMAIL=
INQUIRY_TO_EMAIL=
SITE_URL=
```

Configure values according to the feature you enable:

- `DATABASE_URL` is required only to persist and submit inquiries; static builds do not need a database connection.
- Inquiry email delivery is configured when `RESEND_API_KEY` is set and `INQUIRY_FROM_EMAIL` is a verified Resend sender.
- `INQUIRY_TO_EMAIL` is optional at runtime; when it is unset, inquiry email is delivered to the approved fallback recipient `zahy@sas.upenn.edu`.
- Set `INQUIRY_TO_EMAIL=zahy@sas.upenn.edu` explicitly in Vercel even though the fallback exists.
- `SITE_URL` is optional at runtime because request-origin checks fall back to the request URL, but set it to the canonical production origin in Vercel.

Never submit, store, or use student data in inquiries. The form is for
professional inquiries only; do not include student names, responses,
profiles, account details, or social-media information.

## Commands

- `npm run dev`: start the native Next.js development server
- `npm run build`: create a production Next.js build
- `npm run start`: serve the production build
- `npm test`: build and verify the rendered public routes
- `npm run db:generate`: generate Drizzle migrations after schema changes
- `npm run db:migrate`: apply Drizzle migrations using `DATABASE_URL`

After changing the schema, run the migration commands in order:

```bash
npm run db:generate
npm run db:migrate
```

## Deployment

Deploy the repository as a Vercel Next.js project. Configure all exact
environment names—`DATABASE_URL`, `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`,
`INQUIRY_TO_EMAIL`, and `SITE_URL`—in the Vercel project settings for the
environments that use the corresponding feature. Inquiry submissions require
`DATABASE_URL`; email delivery requires `RESEND_API_KEY` and a verified
`INQUIRY_FROM_EMAIL`; and `INQUIRY_TO_EMAIL=zahy@sas.upenn.edu` should be set
explicitly even though the approved fallback is used when it is omitted. Set
`SITE_URL` to the canonical production origin for production deployments.
