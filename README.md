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

Create `.env.local` with the values required for the features you use:

```bash
DATABASE_URL=
RESEND_API_KEY=
INQUIRY_FROM_EMAIL=
INQUIRY_TO_EMAIL=
SITE_URL=
```

`DATABASE_URL` is read lazily, so static pages can build without a database
connection. Inquiry email delivery remains disabled until the inquiry mail
variables and a verified Resend sender are configured.

## Commands

- `npm run dev`: start the native Next.js development server
- `npm run build`: create a production Next.js build
- `npm run start`: serve the production build
- `npm test`: build and verify the rendered public routes
- `npm run db:generate`: generate Drizzle migrations after schema changes
- `npm run db:migrate`: apply Drizzle migrations using `DATABASE_URL`

## Deployment

Deploy the repository as a Vercel Next.js project. Configure the environment
variables above in the Vercel project settings for each deployment environment.
