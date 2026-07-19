# Vercel Inquiry Forms Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace mailto-only inquiry actions with three tailored Spatial Signal forms that store adult/professional inquiries in Vercel Marketplace Neon Postgres before notifying `zahy@sas.upenn.edu` through Resend.

**Architecture:** Migrate the branch from the Vinext/Cloudflare production adapter to native Next.js App Router, then expose one configuration-driven client form and one same-origin `POST /api/inquiries` Route Handler. The handler validates through pure functions, persists through a Drizzle repository backed by a lazily initialized Neon HTTP client, and invokes an independent Resend adapter only after storage succeeds.

**Tech Stack:** Next.js 16.2.6, React 19.2.6, TypeScript 5.9, shadcn `base-nova` with Base UI, Tailwind CSS 4, Drizzle ORM 0.45, `@neondatabase/serverless`, Resend, Vitest, Testing Library, Node test runner, and Playwright.

## Global Constraints

- Keep the existing eight public route URLs and the approved Spatial Signal layout, content, factual limits, and first-year target labels.
- Provide exactly three inquiry kinds: `school`, `partner`, and `collaborator`.
- Store each valid inquiry before attempting email; email failure must never turn stored success into visitor-facing failure.
- Collect adult/professional inquiry details only. Never collect student names, responses, profiles, account data, social-media information, IP addresses, fingerprints, or analytics identifiers.
- Use Vercel Marketplace Neon Postgres; do not use the sunset `@vercel/postgres` package or Cloudflare D1.
- Use a lazy `getDb()` function. Do not initialize Neon at module evaluation time and do not use a JavaScript `Proxy` around the database client.
- Keep database and Resend secrets server-only. No `NEXT_PUBLIC_` secret names and no database imports in client components.
- Use Base UI-backed shadcn primitives; do not add Radix, Card, gradients, shadows, translucent form surfaces, or modal forms.
- Preserve Instrument Sans, existing Signal tokens, 2px-or-smaller form radii, 120–180ms transitions, reduced-motion overrides, WCAG 2.2 AA contrast, and 44px mobile targets.
- Preview shadcn CLI diffs before adding form primitives.
- Production notification is not described as active until a verified Resend sender delivers a smoke notification to `zahy@sas.upenn.edu`.

---

## File Structure

### Runtime and platform

- `package.json` — native Next scripts, Neon/Resend dependencies, migration scripts.
- `next.config.ts` — explicit Turbopack root for worktree-safe, warning-free builds.
- `README.md` — Vercel, Neon, migration, and email environment instructions.
- `db/index.ts` — lazy Neon/Drizzle client factory.
- `drizzle.config.ts` — Postgres migration configuration loading ignored `.env.local`.
- `tests/rendered-html.test.mjs` — native Next production-server render harness.
- `tests/runtime-platform.test.ts` — guards the Vercel runtime and removal of Cloudflare production code.

### Inquiry domain

- `lib/inquiries/types.ts` — request, normalized record, error, repository, and notification contracts.
- `lib/inquiries/config.ts` — client-safe audience labels and allowed option values.
- `lib/inquiries/validation.ts` — pure normalization and validation.
- `lib/inquiries/repository.ts` — Drizzle-backed persistence interface and implementation.
- `lib/inquiries/notify.ts` — Resend adapter.
- `lib/inquiries/handler.ts` — dependency-injected HTTP workflow.
- `app/api/inquiries/route.ts` — production Route Handler composition only.
- `db/schema.ts` — Postgres enums, `inquiries` table, and throttle index.
- `drizzle/0000_inquiry_forms.sql` and `drizzle/meta/*` — generated Postgres migration artifacts.

### Form interface

- `components/forms/inquiry-form.tsx` — the only new form client island.
- `components/ui/input.tsx`, `textarea.tsx`, `select.tsx`, `checkbox.tsx` — shadcn-owned form primitives.
- `app/schools/page.tsx` — school form placement.
- `app/partners/page.tsx` — partner form placement.
- `app/contact/page.tsx` — three-pathway directory and collaborator form.
- `app/curriculum/page.tsx`, `app/impact/page.tsx`, `app/faq/page.tsx`, `app/about/page.tsx`, `content/site.ts` — canonical form destinations.
- `app/globals.css` — Spatial Signal form layout and state styling.

### Verification

- `tests/inquiry-validation.test.ts` — all three data contracts.
- `tests/inquiry-schema.test.ts` — Postgres schema contract.
- `tests/inquiry-handler.test.ts` — storage, notification, abuse, origin, and failure ordering.
- `tests/inquiry-form.test.tsx` — accessible client behavior.
- `tests/public-routes.test.tsx` and `tests/rendered-html.test.mjs` — form placement and server-rendered copy.
- `tests/design-system.test.ts` — Base UI, no-Card/no-Radix, and server-only database guards.
- `tests/inquiry-responsive.spec.ts` — keyboard, responsive, error, pending, and success browser behavior.

---

### Task 1: Establish the Native Vercel Runtime and Lazy Neon Foundation

**Files:**
- Create: `tests/runtime-platform.test.ts`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `next.config.ts`
- Modify: `db/index.ts`
- Modify: `drizzle.config.ts`
- Modify: `tests/rendered-html.test.mjs`
- Modify: `tests/design-system.test.ts`
- Modify: `README.md`
- Delete: `vite.config.ts`
- Delete: `worker/index.ts`
- Delete: `build/sites-vite-plugin.ts`
- Delete: `.openai/hosting.json`
- Delete: `examples/d1/app/api/notes/route.ts`
- Delete: `examples/d1/db/schema.ts`

**Interfaces:**
- Consumes: existing Next App Router source and `db/schema.ts`.
- Produces: `getDb(): NeonDatabase<typeof schema>`, native `next dev/build/start` scripts, Postgres Drizzle configuration, and a native rendered-HTML harness.

- [ ] **Step 1: Write the failing platform guard**

Create `tests/runtime-platform.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");
const source = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("Vercel runtime", () => {
  it("uses native Next.js commands", () => {
    const pkg = JSON.parse(source("package.json"));
    expect(pkg.scripts).toMatchObject({
      dev: "next dev",
      build: "next build",
      start: "next start",
      "db:generate": "drizzle-kit generate",
      "db:migrate": "drizzle-kit migrate",
    });
  });

  it("uses a lazy Neon client without Cloudflare production imports", () => {
    expect(source("db/index.ts")).toContain("@neondatabase/serverless");
    expect(source("db/index.ts")).toContain("export function getDb()");
    expect(source("db/index.ts")).not.toMatch(/cloudflare:workers|drizzle-orm\/d1/);
    expect(source("package.json")).not.toMatch(/vinext|wrangler|@cloudflare\/vite-plugin/);
  });

  it("sets an explicit Turbopack root", () => {
    expect(source("next.config.ts")).toContain("root: process.cwd()");
  });
});
```

- [ ] **Step 2: Run the platform guard and record the expected failure**

Run:

```bash
npm run test:unit -- tests/runtime-platform.test.ts
```

Expected: FAIL because scripts still call Vinext, `db/index.ts` imports Cloudflare D1, and `next.config.ts` has no explicit Turbopack root.

- [ ] **Step 3: Install the production dependencies and remove Cloudflare production packages**

Run:

```bash
npm install @neondatabase/serverless@1.0.2 resend@6.17.2
npm install --save-dev dotenv@17.2.3 @testing-library/user-event@14.6.1
npm uninstall vinext @cloudflare/vite-plugin wrangler
```

Update `package.json` scripts to:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "test:unit": "vitest run",
  "test": "npm run build && node --test tests/rendered-html.test.mjs",
  "lint": "eslint . --ignore-pattern .next",
  "db:generate": "drizzle-kit generate",
  "db:migrate": "drizzle-kit migrate"
}
```

- [ ] **Step 4: Replace the D1 client with a build-safe lazy Neon client**

Replace `db/index.ts` with:

```ts
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function createDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is not configured.");
  return drizzle(neon(databaseUrl), { schema });
}

let database: ReturnType<typeof createDb> | null = null;

export function getDb() {
  database ??= createDb();
  return database;
}
```

Replace `drizzle.config.ts` with:

```ts
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: process.env.DOTENV_CONFIG_PATH ?? ".env.local" });

export default defineConfig({
  out: "./drizzle",
  schema: "./db/schema.ts",
  dialect: "postgresql",
  dbCredentials: process.env.DATABASE_URL
    ? { url: process.env.DATABASE_URL }
    : undefined,
});
```

- [ ] **Step 5: Configure Next and remove obsolete Cloudflare runtime files**

Replace `next.config.ts` with:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
};

export default nextConfig;
```

Delete the six obsolete Vinext/Cloudflare files listed in this task. Keep `vitest.config.ts`, `@vitejs/plugin-react`, and the transitive Vite test toolchain because Vitest still consumes them.

- [ ] **Step 6: Move rendered-route tests to a native Next production server**

Replace the imports and `render()` helper at the top of `tests/rendered-html.test.mjs` with:

```js
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { after, before, test } from "node:test";

const origin = "http://127.0.0.1:4175";
let server;
let serverOutput = "";

before(async () => {
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "4175"],
    { cwd: process.cwd(), env: { ...process.env, NODE_ENV: "production" }, stdio: ["ignore", "pipe", "pipe"] },
  );
  server.stdout.on("data", (chunk) => { serverOutput += chunk.toString(); });
  server.stderr.on("data", (chunk) => { serverOutput += chunk.toString(); });

  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(origin);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error(`Next server did not become ready:\n${serverOutput}`);
});

after(() => server?.kill("SIGTERM"));

async function render(pathname = "/") {
  return fetch(new URL(pathname, origin), { headers: { accept: "text/html" } });
}
```

Leave every existing route assertion below the helper intact.

- [ ] **Step 7: Update runtime documentation and design guards**

Rewrite `README.md` to identify native Next.js/Vercel, list `DATABASE_URL`, `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, `INQUIRY_TO_EMAIL`, and `SITE_URL`, and document `npm run db:generate` plus `npm run db:migrate`. In `tests/design-system.test.ts`, remove the two Vite optimization assertions and add:

```ts
it("keeps the production runtime native to Next and Vercel", () => {
  const packageJson = source("package.json");
  expect(packageJson).not.toMatch(/vinext|wrangler|@cloudflare\/vite-plugin/);
  expect(source("db/index.ts")).not.toMatch(/cloudflare:workers|drizzle-orm\/d1/);
  expect(source("next.config.ts")).toContain("root: process.cwd()");
});
```

- [ ] **Step 8: Verify native runtime and commit**

Run:

```bash
npm run test:unit -- tests/runtime-platform.test.ts tests/design-system.test.ts
npm run build
npm test
```

Expected: platform/design tests PASS, native Next build exits 0 without the workspace-root warning, and all existing rendered-route tests PASS through `next start`.

Commit:

```bash
git add package.json package-lock.json next.config.ts db/index.ts drizzle.config.ts README.md tests/runtime-platform.test.ts tests/rendered-html.test.mjs tests/design-system.test.ts
git add -u .openai build examples worker vite.config.ts
git commit -m "build: migrate site runtime to Vercel"
```

---

### Task 2: Define and Validate the Three Inquiry Contracts

**Files:**
- Create: `lib/inquiries/types.ts`
- Create: `lib/inquiries/config.ts`
- Create: `lib/inquiries/validation.ts`
- Create: `tests/inquiry-validation.test.ts`

**Interfaces:**
- Produces: `InquiryKind`, `InquiryInput`, `NormalizedInquiry`, `InquiryField`, `InquiryFieldErrors`, `ValidationResult`, `inquiryDefinitions`, `gradeBandOptions`, and `validateInquiry(input, now)`.
- Consumes: no database, email, React, or environment state.

- [ ] **Step 1: Write failing contract tests**

Create `tests/inquiry-validation.test.ts` with one valid payload per kind and explicit failures:

```ts
import { describe, expect, it } from "vitest";
import { validateInquiry } from "../lib/inquiries/validation";

const now = 1_800_000_000_000;
const shared = {
  name: "Alex Rivera",
  role: "Principal",
  email: " ALEX@EXAMPLE.ORG ",
  organization: "North School",
  location: "Philadelphia, PA",
  message: "We are exploring a responsible founding cohort.",
  consent: true,
  website: "",
  startedAt: now - 5_000,
};

describe("inquiry validation", () => {
  it.each([
    [{ ...shared, kind: "school", gradeBands: ["grades-6-8"], interest: "pilot" }, "school"],
    [{ ...shared, kind: "partner", gradeBands: [], interest: "research" }, "partner"],
    [{ ...shared, kind: "collaborator", organization: "", gradeBands: [], interest: "education" }, "collaborator"],
  ] as const)("normalizes a valid %s inquiry", (input, kind) => {
    const result = validateInquiry(input, now);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.kind).toBe(kind);
      expect(result.value.email).toBe("alex@example.org");
    }
  });

  it("requires a school organization and at least one approved grade band", () => {
    const result = validateInquiry({ ...shared, kind: "school", organization: "", gradeBands: ["grade-3"], interest: "pilot" }, now);
    expect(result).toMatchObject({ ok: false, fieldErrors: { organization: expect.any(String), gradeBands: expect.any(String) } });
  });

  it("rejects invalid audience options, missing consent, invalid email, and impossible completion time", () => {
    const result = validateInquiry({ ...shared, kind: "partner", email: "wrong", interest: "pilot", consent: false, startedAt: now - 200 }, now);
    expect(result).toMatchObject({ ok: false, fieldErrors: { email: expect.any(String), interest: expect.any(String), consent: expect.any(String), startedAt: expect.any(String) } });
  });

  it("rejects overlong values instead of truncating them", () => {
    const result = validateInquiry({ ...shared, kind: "collaborator", interest: "education", message: "x".repeat(2_001) }, now);
    expect(result).toMatchObject({ ok: false, fieldErrors: { message: expect.any(String) } });
  });
});
```

- [ ] **Step 2: Run the tests and confirm missing modules fail**

Run `npm run test:unit -- tests/inquiry-validation.test.ts`.

Expected: FAIL because `lib/inquiries/validation.ts` does not exist.

- [ ] **Step 3: Implement shared types and client-safe definitions**

Create `lib/inquiries/types.ts`:

```ts
export type InquiryKind = "school" | "partner" | "collaborator";
export type NotificationStatus = "pending" | "sent" | "failed" | "not_configured";
export type NotificationResult = "sent" | "not_configured";
export type InquiryField = "kind" | "name" | "role" | "email" | "organization" | "location" | "gradeBands" | "interest" | "message" | "consent" | "startedAt";
export type InquiryFieldErrors = Partial<Record<InquiryField, string>>;

export type InquiryInput = {
  kind?: unknown; name?: unknown; role?: unknown; email?: unknown;
  organization?: unknown; location?: unknown; gradeBands?: unknown;
  interest?: unknown; message?: unknown; consent?: unknown;
  website?: unknown; startedAt?: unknown;
};

export type NormalizedInquiry = {
  kind: InquiryKind; name: string; role: string; email: string;
  organization: string; location: string; gradeBands: string[];
  interest: string; message: string; consent: true;
};

export type ValidationResult =
  | { ok: true; value: NormalizedInquiry }
  | { ok: false; fieldErrors: InquiryFieldErrors };

export type StoredInquiry = NormalizedInquiry & { id: string; createdAt: Date };
```

Create `lib/inquiries/config.ts`:

```ts
import type { InquiryKind } from "./types";

export const gradeBandOptions = [
  ["grades-4-5", "Grades 4–5"],
  ["grades-6-8", "Grades 6–8"],
  ["grades-9-12", "Grades 9–12"],
] as const;

export const inquiryDefinitions = {
  school: {
    accessibleName: "School inquiry",
    organizationLabel: "School or district",
    organizationRequired: true,
    interestLabel: "Area of interest",
    submitLabel: "Send school inquiry",
    interests: [["pilot", "Founding-school pilot"], ["workshop", "Workshop"], ["curriculum", "Curriculum conversation"], ["conversation", "General conversation"]],
  },
  partner: {
    accessibleName: "Funder and partner inquiry",
    organizationLabel: "Organization",
    organizationRequired: true,
    interestLabel: "Support interest",
    submitLabel: "Send partnership inquiry",
    interests: [["funding", "Funding"], ["research", "Research and evaluation"], ["implementation", "Implementation connections"], ["strategic", "Strategic collaboration"], ["conversation", "General conversation"]],
  },
  collaborator: {
    accessibleName: "Collaborator inquiry",
    organizationLabel: "Organization, if applicable",
    organizationRequired: false,
    interestLabel: "Area of expertise",
    submitLabel: "Introduce yourself",
    interests: [["curriculum", "Curriculum design"], ["education", "Education"], ["research", "Research and evaluation"], ["safety", "Youth well-being and online safety"], ["facilitation", "Facilitation"], ["advising", "Advising"], ["other", "Another relevant specialty"]],
  },
} as const satisfies Record<InquiryKind, { accessibleName: string; organizationLabel: string; organizationRequired: boolean; interestLabel: string; submitLabel: string; interests: readonly (readonly [string, string])[] }>;
```

- [ ] **Step 4: Implement strict pure validation**

Create `lib/inquiries/validation.ts` with these rules:

```ts
import { gradeBandOptions, inquiryDefinitions } from "./config";
import type { InquiryFieldErrors, InquiryInput, InquiryKind, ValidationResult } from "./types";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedGradeBands = new Set<string>(gradeBandOptions.map(([value]) => value));
const limits = { name: 120, role: 120, email: 254, organization: 180, location: 180, message: 2_000 } as const;

function text(value: unknown) { return typeof value === "string" ? value.trim() : ""; }

export function validateInquiry(input: InquiryInput, now = Date.now()): ValidationResult {
  const errors: InquiryFieldErrors = {};
  const kind: InquiryKind | null = input.kind === "school" || input.kind === "partner" || input.kind === "collaborator" ? input.kind : null;
  const name = text(input.name); const role = text(input.role); const email = text(input.email).toLowerCase();
  const organization = text(input.organization); const location = text(input.location); const message = text(input.message);
  const interest = text(input.interest); const startedAt = typeof input.startedAt === "number" ? input.startedAt : 0;
  const submittedBands = Array.isArray(input.gradeBands) ? input.gradeBands.filter((value): value is string => typeof value === "string") : [];

  if (!kind) errors.kind = "Choose a valid inquiry pathway.";
  if (name.length < 2) errors.name = "Enter your full name."; else if (name.length > limits.name) errors.name = "Keep your name under 120 characters.";
  if (role.length < 2) errors.role = "Enter your professional role."; else if (role.length > limits.role) errors.role = "Keep your role under 120 characters.";
  if (!emailPattern.test(email) || email.length > limits.email) errors.email = "Enter a valid work email address.";
  if (kind && inquiryDefinitions[kind].organizationRequired && organization.length < 2) errors.organization = "Enter your organization.";
  else if (organization.length > limits.organization) errors.organization = "Keep the organization under 180 characters.";
  if (location.length > limits.location) errors.location = "Keep the location under 180 characters.";
  if (message.length > limits.message) errors.message = "Keep the message under 2,000 characters.";
  if (kind && !inquiryDefinitions[kind].interests.some(([value]) => value === interest)) errors.interest = "Choose a valid area of interest.";
  if (kind === "school" && (!submittedBands.length || submittedBands.some((value) => !allowedGradeBands.has(value)))) errors.gradeBands = "Choose at least one listed grade band.";
  if (input.consent !== true) errors.consent = "Confirm that we may respond to your inquiry.";
  if (!startedAt || now - startedAt < 1_500) errors.startedAt = "Please take a moment and submit again.";

  if (Object.keys(errors).length) return { ok: false, fieldErrors: errors };
  return { ok: true, value: { kind: kind!, name, role, email, organization, location, gradeBands: kind === "school" ? [...new Set(submittedBands)] : [], interest, message, consent: true } };
}
```

- [ ] **Step 5: Run validation coverage and commit**

Run `npm run test:unit -- tests/inquiry-validation.test.ts`.

Expected: 4 tests PASS.

Commit:

```bash
git add lib/inquiries/types.ts lib/inquiries/config.ts lib/inquiries/validation.ts tests/inquiry-validation.test.ts
git commit -m "feat: define inquiry contracts"
```

---

### Task 3: Add the Neon Postgres Schema, Migration, and Repository

**Files:**
- Modify: `db/schema.ts`
- Create: `lib/inquiries/repository.ts`
- Create: `tests/inquiry-schema.test.ts`
- Create: `tests/inquiry-repository.test.ts`
- Replace: `drizzle/meta/_journal.json`
- Create via generator: `drizzle/0000_inquiry_forms.sql`
- Create via generator: `drizzle/meta/0000_snapshot.json`

**Interfaces:**
- Consumes: `NormalizedInquiry`, `NotificationStatus`, `StoredInquiry`, and `getDb()`.
- Produces: `inquiries`, `InquiryRepository`, and `createNeonInquiryRepository()`.

> **Approved correction (2026-07-19):** The design specification's rolling-hour limit is authoritative. The repository must admit and insert in one atomic PostgreSQL transaction; a separate count followed by insert is not concurrency-safe. Serialize submissions for the same normalized email with `pg_advisory_xact_lock` inside one Neon batch, then conditionally insert only when fewer than three rows exist in the rolling hour.

- [ ] **Step 1: Write the failing schema contract**

Create `tests/inquiry-schema.test.ts`:

```ts
import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { inquiries } from "../db/schema";

describe("inquiry Postgres schema", () => {
  it("contains only the approved durable inquiry fields and throttle index", () => {
    const config = getTableConfig(inquiries);
    expect(config.columns.map((column) => column.name)).toEqual([
      "id", "kind", "name", "role", "email", "organization", "location",
      "grade_bands", "interest", "message", "consent", "notification_status", "created_at",
    ]);
    expect(config.indexes.map((index) => index.config.name)).toContain("inquiries_email_created_idx");
    expect(config.columns.map((column) => column.name)).not.toEqual(expect.arrayContaining(["ip_address", "user_agent", "started_at", "website"]));
  });
});
```

- [ ] **Step 2: Run the schema test and confirm the missing table fails**

Run `npm run test:unit -- tests/inquiry-schema.test.ts`.

Expected: FAIL because `db/schema.ts` exports no `inquiries` table.

- [ ] **Step 3: Define the Postgres schema**

Replace `db/schema.ts` with:

```ts
import { sql } from "drizzle-orm";
import { boolean, index, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const inquiryKind = pgEnum("inquiry_kind", ["school", "partner", "collaborator"]);
export const notificationStatus = pgEnum("notification_status", ["pending", "sent", "failed", "not_configured"]);

export const inquiries = pgTable("inquiries", {
  id: uuid("id").defaultRandom().primaryKey(),
  kind: inquiryKind("kind").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  email: text("email").notNull(),
  organization: text("organization").notNull().default(""),
  location: text("location").notNull().default(""),
  gradeBands: text("grade_bands").array().notNull().default(sql`'{}'::text[]`),
  interest: text("interest").notNull(),
  message: text("message").notNull().default(""),
  consent: boolean("consent").notNull(),
  notificationStatus: notificationStatus("notification_status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("inquiries_email_created_idx").on(table.email, table.createdAt)]);
```

- [ ] **Step 4: Implement the repository boundary**

Create `lib/inquiries/repository.ts`:

```ts
import { eq, sql } from "drizzle-orm";
import { getDb } from "../../db";
import { inquiries } from "../../db/schema";
import type { NormalizedInquiry, NotificationStatus, StoredInquiry } from "./types";

export interface InquiryRepository {
  createIfAllowed(value: NormalizedInquiry, since: Date): Promise<StoredInquiry | null>;
  setNotificationStatus(id: string, status: NotificationStatus): Promise<void>;
}

export function createNeonInquiryRepository(): InquiryRepository {
  const db = getDb();
  return {
    async createIfAllowed(value, since) {
      const gradeBands = value.gradeBands.length
        ? sql`ARRAY[${sql.join(value.gradeBands.map((gradeBand) => sql`${gradeBand}`), sql`, `)}]::text[]`
        : sql`ARRAY[]::text[]`;
      const lock = db.execute(sql`select pg_advisory_xact_lock(hashtextextended(${value.email}, 0))`);
      const insert = db.execute(sql<{ id: string; createdAt: Date | string }>`
        insert into "inquiries" ("kind", "name", "role", "email", "organization", "location", "grade_bands", "interest", "message", "consent")
        select ${value.kind}::"inquiry_kind", ${value.name}, ${value.role}, ${value.email}, ${value.organization}, ${value.location}, ${gradeBands}, ${value.interest}, ${value.message}, ${value.consent}
        where (select count(*) from "inquiries" where "email" = ${value.email} and "created_at" >= ${since}) < 3
        returning "id", "created_at" as "createdAt"
      `);
      const [, insertion] = await db.batch([lock, insert]);
      const row = insertion.rows[0] as { id: string; createdAt: Date | string } | undefined;
      if (!row) return null;
      return { ...value, id: row.id, createdAt: row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt) };
    },
    async setNotificationStatus(id, status) {
      await db.update(inquiries).set({ notificationStatus: status }).where(eq(inquiries.id, id));
    },
  };
}
```

Add a credential-free repository boundary test that compiles the parameterized SQL and proves the lock and conditional insert are submitted together in one Neon transaction batch. Add a concurrency-oriented handler regression that submits more than three requests for one normalized email at once and observes exactly three stored successes.

- [ ] **Step 5: Generate and inspect the Postgres migration**

Remove the old empty SQLite journal, then run:

```bash
npm run db:generate -- --name inquiry_forms
```

Expected: `drizzle/0000_inquiry_forms.sql`, a Postgres snapshot, and a Postgres journal are created. Inspect the SQL and confirm it creates exactly two enums, one `inquiries` table, and `inquiries_email_created_idx`, with no IP, user-agent, fingerprint, student, or analytics column.

- [ ] **Step 6: Verify schema, build, and commit**

Run:

```bash
npm run test:unit -- tests/inquiry-schema.test.ts tests/inquiry-repository.test.ts
npm run build
git diff --check
```

Expected: schema test PASS, build exits 0 without `DATABASE_URL`, and the diff check is clean.

Commit:

```bash
git add db/schema.ts lib/inquiries/repository.ts drizzle tests/inquiry-schema.test.ts tests/inquiry-repository.test.ts
git commit -m "feat: add Neon inquiry storage"
```

---

### Task 4: Implement the Store-First API and Resend Notification Workflow

**Files:**
- Create: `lib/inquiries/notify.ts`
- Create: `lib/inquiries/handler.ts`
- Create: `app/api/inquiries/route.ts`
- Create: `tests/inquiry-handler.test.ts`
- Create: `tests/inquiry-route.test.ts`

**Interfaces:**
- Consumes: `validateInquiry`, `InquiryRepository`, `StoredInquiry`, and server-only Resend environment variables.
- Produces: `notifyInquiry(record)`, `createInquiryHandler(dependencies)`, and `POST(request)`.

> **Approved correction (2026-07-19):** Consume the atomic `createIfAllowed(value, since)` repository operation. Resolve the production repository lazily inside the handler's storage failure boundary so a missing `DATABASE_URL` produces `503` rather than an uncaught exception. Parse the Content-Type MIME token exactly, and cap body reads incrementally rather than buffering an unbounded stream.

- [ ] **Step 1: Write failing workflow tests**

Create `tests/inquiry-handler.test.ts` with an in-memory `InquiryRepository`. Cover these exact cases:

```ts
import { describe, expect, it, vi } from "vitest";
import { createInquiryHandler } from "../lib/inquiries/handler";
import type { InquiryRepository } from "../lib/inquiries/repository";

const now = 1_800_000_000_000;
const payload = { kind: "partner", name: "Jordan Lee", role: "Program Officer", email: "jordan@example.org", organization: "Example Foundation", location: "", gradeBands: [], interest: "funding", message: "Interested in the first cohort.", consent: true, website: "", startedAt: now - 5_000 };
const request = (body: unknown, headers = {}) => new Request("https://thoughtful.example/api/inquiries", { method: "POST", headers: { "content-type": "application/json", origin: "https://thoughtful.example", ...headers }, body: JSON.stringify(body) });

function repository(overrides: Partial<InquiryRepository> = {}): InquiryRepository {
  return {
    createIfAllowed: vi.fn(async (value) => ({ ...value, id: "11111111-1111-4111-8111-111111111111", createdAt: new Date(now) })),
    setNotificationStatus: vi.fn(async () => undefined),
    ...overrides,
  };
}

describe("inquiry handler", () => {
  it("stores before notifying and records sent status", async () => {
    const events: string[] = [];
    const repo = repository({ createIfAllowed: vi.fn(async (value) => { events.push("stored"); return { ...value, id: "11111111-1111-4111-8111-111111111111", createdAt: new Date(now) }; }), setNotificationStatus: vi.fn(async (_id, status) => { events.push(status); }) });
    const handle = createInquiryHandler({ repository: repo, notify: vi.fn(async () => { events.push("notified"); return "sent"; }), now: () => now, isOriginAllowed: () => true });
    expect((await handle(request(payload))).status).toBe(201);
    expect(events).toEqual(["stored", "notified", "sent"]);
  });

  it("returns stored success and records failed when notification throws", async () => {
    const repo = repository();
    const response = await createInquiryHandler({ repository: repo, notify: vi.fn(async () => { throw new Error("mail unavailable"); }), now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(201);
    expect(repo.setNotificationStatus).toHaveBeenCalledWith(expect.any(String), "failed");
  });

  it("returns 503 and never notifies when storage fails", async () => {
    const notify = vi.fn(async () => "sent" as const);
    const response = await createInquiryHandler({ repository: repository({ createIfAllowed: vi.fn(async () => { throw new Error("database unavailable"); }) }), notify, now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(503);
    expect(notify).not.toHaveBeenCalled();
  });

  it("returns 429 when atomic persistence declines the inquiry", async () => {
    const repo = repository({ createIfAllowed: vi.fn(async () => null) });
    const response = await createInquiryHandler({ repository: repo, notify: vi.fn(async () => "sent" as const), now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(429);
  });

  it("records not_configured without failing stored success", async () => {
    const repo = repository();
    const response = await createInquiryHandler({ repository: repo, notify: vi.fn(async () => "not_configured" as const), now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(201);
    expect(repo.setNotificationStatus).toHaveBeenCalledWith(expect.any(String), "not_configured");
  });

  it("rejects a non-JSON request", async () => {
    const handle = createInquiryHandler({ repository: repository(), notify: vi.fn(async () => "sent" as const), now: () => now, isOriginAllowed: () => true });
    const response = await handle(new Request("https://thoughtful.example/api/inquiries", { method: "POST", headers: { "content-type": "text/plain" }, body: "not json" }));
    expect(response.status).toBe(400);
  });

  it.each([["origin", 403], ["payload", 413], ["validation", 400]] as const)("returns the required %s response", async (scenario, status) => {
    const repo = repository();
    const handle = createInquiryHandler({ repository: repo, notify: vi.fn(async () => "sent" as const), now: () => now, isOriginAllowed: () => scenario !== "origin", maxBytes: scenario === "payload" ? 4 : 32_768 });
    const body = scenario === "validation" ? { ...payload, consent: false } : payload;
    expect((await handle(request(body))).status).toBe(status);
  });

  it("silently accepts a populated honeypot without storage or notification", async () => {
    const repo = repository(); const notify = vi.fn(async () => "sent" as const);
    const response = await createInquiryHandler({ repository: repo, notify, now: () => now, isOriginAllowed: () => true })(request({ ...payload, website: "spam.example" }));
    expect(response.status).toBe(201);
    expect(repo.createIfAllowed).not.toHaveBeenCalled();
    expect(notify).not.toHaveBeenCalled();
  });
});
```

Also cover eight concurrent valid submissions for one normalized email (exactly three `201`, then five `429`), `application/jsonp` rejection, `application/json` with parameters, malformed JSON, declared oversize, cancellation of an over-limit body stream, and the real route's `503` response without `DATABASE_URL`.

- [ ] **Step 2: Run tests and confirm the missing handler fails**

Run `npm run test:unit -- tests/inquiry-handler.test.ts`.

Expected for the correction wave: FAIL because the existing route eagerly constructs the database, MIME matching accepts JSON lookalikes, the handler uses separate count/create calls, and `request.text()` drains an over-limit stream.

- [ ] **Step 3: Implement the Resend adapter**

Create `lib/inquiries/notify.ts`:

```ts
import { Resend } from "resend";
import type { NotificationResult, StoredInquiry } from "./types";

export async function notifyInquiry(record: StoredInquiry): Promise<NotificationResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.INQUIRY_FROM_EMAIL;
  if (!apiKey || !from) return "not_configured";

  const lines = [
    `Inquiry ${record.id}`, `Audience: ${record.kind}`, `Name: ${record.name}`,
    `Role: ${record.role}`, `Email: ${record.email}`, `Organization: ${record.organization || "Independent"}`,
    `Location: ${record.location || "Not provided"}`, `Grade bands: ${record.gradeBands.join(", ") || "Not applicable"}`,
    `Interest: ${record.interest}`, "", record.message || "No additional message.",
  ];
  const { error } = await new Resend(apiKey).emails.send({
    from,
    to: process.env.INQUIRY_TO_EMAIL ?? "zahy@sas.upenn.edu",
    replyTo: record.email,
    subject: `${record.kind} inquiry from ${record.organization || record.name}`,
    text: lines.join("\n"),
  });
  if (error) throw new Error(error.message);
  return "sent";
}
```

- [ ] **Step 4: Implement the dependency-injected handler**

Create `lib/inquiries/handler.ts`:

```ts
import type { InquiryRepository } from "./repository";
import type { InquiryInput, NotificationResult, StoredInquiry } from "./types";
import { validateInquiry } from "./validation";

type Dependencies = {
  repository: InquiryRepository | (() => InquiryRepository);
  notify: (record: StoredInquiry) => Promise<NotificationResult>;
  now?: () => number;
  isOriginAllowed?: (request: Request) => boolean;
  maxBytes?: number;
};

const success = { message: "Your inquiry is safely received. We’ll be in touch." };

async function readBody(request: Request, maxBytes: number): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return body + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        try { await reader.cancel(); } catch { /* The request is already being rejected. */ }
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export function sameOrigin(request: Request) {
  if (process.env.NODE_ENV !== "production") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set([new URL(request.url).origin]);
  if (process.env.SITE_URL) {
    try { allowed.add(new URL(process.env.SITE_URL).origin); } catch { /* A malformed optional canonical URL grants no access. */ }
  }
  return allowed.has(origin);
}

export function createInquiryHandler({
  repository,
  notify,
  now = Date.now,
  isOriginAllowed = sameOrigin,
  maxBytes = 32_768,
}: Dependencies) {
  return async function handle(request: Request) {
    if (!isOriginAllowed(request)) {
      return Response.json({ formError: "This inquiry could not be verified." }, { status: 403 });
    }
    const contentType = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
    if (contentType !== "application/json") {
      return Response.json({ formError: "Submit a valid inquiry." }, { status: 400 });
    }
    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return Response.json({ formError: "This inquiry is too large to submit." }, { status: 413 });
    }

    const body = await readBody(request, maxBytes);
    if (body === null) {
      return Response.json({ formError: "This inquiry is too large to submit." }, { status: 413 });
    }

    let input: InquiryInput;
    try {
      const parsed: unknown = JSON.parse(body);
      input = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as InquiryInput : {};
    } catch {
      return Response.json({ formError: "Submit a valid inquiry." }, { status: 400 });
    }

    if (typeof input.website === "string" && input.website.trim()) {
      return Response.json({ reference: null, ...success }, { status: 201 });
    }

    const currentTime = now();
    const result = validateInquiry(input, currentTime);
    if (!result.ok) return Response.json({ fieldErrors: result.fieldErrors }, { status: 400 });

    let activeRepository: InquiryRepository;
    let stored: StoredInquiry | null;
    try {
      activeRepository = typeof repository === "function" ? repository() : repository;
      stored = await activeRepository.createIfAllowed(result.value, new Date(currentTime - 60 * 60 * 1_000));
    } catch {
      return Response.json({ formError: "We could not safely save your inquiry. Your answers are still here; please try again." }, { status: 503 });
    }
    if (!stored) {
      return Response.json({ formError: "We received several recent inquiries from this address. Please try again later." }, { status: 429 });
    }

    try {
      const status = await notify(stored);
      try { await activeRepository.setNotificationStatus(stored.id, status); } catch { /* The stored inquiry remains authoritative. */ }
    } catch {
      try { await activeRepository.setNotificationStatus(stored.id, "failed"); } catch { /* The stored inquiry remains authoritative. */ }
    }

    return Response.json({ reference: stored.id, ...success }, { status: 201 });
  };
}
```

Do not add logging inside caught branches. A notification-status update failure remains non-fatal because the stored row is still the source of truth.

- [ ] **Step 5: Compose the production route without top-level database initialization**

Create `app/api/inquiries/route.ts`:

```ts
import { createInquiryHandler } from "../../../lib/inquiries/handler";
import { notifyInquiry } from "../../../lib/inquiries/notify";
import { createNeonInquiryRepository } from "../../../lib/inquiries/repository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return createInquiryHandler({
    repository: createNeonInquiryRepository,
    notify: notifyInquiry,
  })(request);
}
```

- [ ] **Step 6: Verify workflow, build safety, and commit**

Run:

```bash
npm run test:unit -- tests/inquiry-validation.test.ts tests/inquiry-schema.test.ts tests/inquiry-repository.test.ts tests/inquiry-handler.test.ts tests/inquiry-route.test.ts
npm run build
```

Expected: all inquiry tests PASS; native build exits 0 without `DATABASE_URL`, `RESEND_API_KEY`, or sender configuration because no adapter initializes at module evaluation time.

Commit:

```bash
git add lib/inquiries/repository.ts lib/inquiries/handler.ts app/api/inquiries/route.ts tests/inquiry-repository.test.ts tests/inquiry-handler.test.ts tests/inquiry-route.test.ts docs/superpowers/plans/2026-07-19-vercel-inquiry-forms.md
git commit -m "feat: add store-first inquiry API"
```

---

### Task 5: Add Base UI Form Primitives and Spatial Signal Form Styling

**Files:**
- Create via shadcn: `components/ui/input.tsx`
- Create via shadcn: `components/ui/textarea.tsx`
- Create via shadcn: `components/ui/select.tsx`
- Create via shadcn: `components/ui/checkbox.tsx`
- Modify: `app/globals.css`
- Modify: `tests/design-system.test.ts`

**Interfaces:**
- Consumes: existing `base-nova` components configuration and Spatial Signal tokens.
- Produces: reusable Input, Textarea, Select, and Checkbox source plus `.inquiry-*` style contracts.

- [ ] **Step 1: Extend the failing design guard**

Add to `tests/design-system.test.ts`:

```ts
it("keeps inquiry controls inside the Base UI Spatial Signal system", () => {
  const controlSource = ["input", "textarea", "select", "checkbox"]
    .map((name) => source(`components/ui/${name}.tsx`))
    .join("\n");
  const applicationSource = [sourceTree("app"), sourceTree("components")].join("\n");
  expect(controlSource).toMatch(/@base-ui\/react/);
  expect(controlSource).not.toMatch(/shadow-|backdrop-|cn-menu-translucent|rounded-(?:md|lg)|rounded-\[4px\]|dark:/);
  expect(applicationSource).not.toMatch(/@radix-ui|from ["']radix-ui["']|components\/ui\/card/i);
  expect(source("app/globals.css")).toContain(".inquiry-form");
  expect(source("app/globals.css")).not.toMatch(/\.inquiry[^{}]*\{[^{}]*(?:linear-gradient|conic-gradient|box-shadow|backdrop-filter)/s);
});
```

- [ ] **Step 2: Run the guard and confirm missing controls/styles fail**

Run `npm run test:unit -- tests/design-system.test.ts`.

Expected: FAIL because the shadcn control source and `.inquiry-form` styles are absent.

- [ ] **Step 3: Preview and install shadcn source**

Run in order:

```bash
npx shadcn@latest add input textarea select checkbox --dry-run
npx shadcn@latest add input textarea select checkbox --diff
npx shadcn@latest add input textarea select checkbox
```

Inspect every created file. `input.tsx`, `select.tsx`, and `checkbox.tsx` must import `@base-ui/react`; no generated file may import Radix. Preserve the existing customized `Button` without overwriting it.

Customize the copied source immediately:

- Input: `h-11 rounded-[2px] border-foreground bg-background px-3 transition-colors duration-150 focus-visible:ring-2`.
- Textarea: `min-h-36 rounded-[2px] border-foreground bg-background px-3 py-2 transition-colors duration-150 focus-visible:ring-2`.
- Select trigger: `h-11 w-full rounded-[2px] border-foreground bg-background px-3 transition-colors duration-150 focus-visible:ring-2`.
- Select popup: opaque `bg-background`, `border border-foreground`, `rounded-[2px]`, no shadow, no translucent menu class, and no dark-mode class.
- Select items: `min-h-11 rounded-[1px] px-3` with the existing foreground/background focus tokens.
- Checkbox: `size-5 rounded-[1px] border-foreground bg-background transition-colors duration-150 focus-visible:ring-2`, while retaining the generated enlarged hit-area pseudo-element.

Remove every generated `shadow-*`, `backdrop-*`, `cn-menu-translucent`, `rounded-md`, `rounded-lg`, `rounded-[4px]`, and `dark:*` class from these four files.

- [ ] **Step 4: Apply Spatial Signal form styles**

Add CSS for these exact structural selectors:

```css
.inquiry-chapter { scroll-margin-top: 6rem; }
.inquiry-layout { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 2rem; }
.inquiry-layout__intro { grid-column: span 4; }
.inquiry-form { grid-column: 6 / -1; display: grid; gap: 0; border-block: 1px solid currentColor; }
.inquiry-form__row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-bottom: 1px solid currentColor; }
.inquiry-field { display: grid; align-content: start; gap: .5rem; min-width: 0; padding: 1rem; }
.inquiry-field + .inquiry-field { border-left: 1px solid currentColor; }
.inquiry-field--wide { grid-column: 1 / -1; }
.inquiry-label { font-size: .75rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.inquiry-help, .inquiry-count { font-size: .8125rem; line-height: 1.4; }
.inquiry-error { color: currentColor; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; }
.inquiry-options { display: grid; gap: .625rem; border: 0; padding: 0; }
.inquiry-option { display: flex; min-height: 44px; align-items: center; gap: .75rem; }
.inquiry-form [data-slot="input"], .inquiry-form [data-slot="select-trigger"] { min-height: 44px; }
.inquiry-privacy { display: grid; gap: .5rem; padding: 1rem; border-bottom: 1px solid currentColor; }
.inquiry-honeypot { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
.inquiry-actions { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem; }
.inquiry-summary { border: 2px solid currentColor; padding: 1rem; }
.inquiry-success { grid-column: 6 / -1; border-block: 2px solid currentColor; padding: 2rem 0; }
@media (max-width: 767px) {
  .inquiry-layout { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.5rem; }
  .inquiry-layout__intro, .inquiry-form, .inquiry-success { grid-column: 1 / -1; }
  .inquiry-form__row { grid-template-columns: 1fr; }
  .inquiry-field + .inquiry-field { border-left: 0; border-top: 1px solid currentColor; }
  .inquiry-actions { align-items: stretch; flex-direction: column; }
  .inquiry-actions button { min-height: 44px; width: 100%; }
}
```

Merge these rules with current spacing and tone selectors instead of duplicating equivalent declarations. Style the generated controls with current background, foreground, border, ring, radius, and motion tokens only.

- [ ] **Step 5: Verify generated source and commit**

```bash
npm run test:unit -- tests/design-system.test.ts
if rg -n "@radix-ui|from \"radix-ui\"|components/ui/card" components/ui app/globals.css; then exit 1; fi
```

Expected: design-system tests PASS and source inspection finds no Radix or Card composition.

Commit:

```bash
git add components/ui/input.tsx components/ui/textarea.tsx components/ui/select.tsx components/ui/checkbox.tsx app/globals.css tests/design-system.test.ts package.json package-lock.json
git commit -m "feat: add Spatial Signal form primitives"
```

---

### Task 6: Build the Accessible Configuration-Driven Inquiry Form

**Files:**
- Create: `components/forms/inquiry-form.tsx`
- Create: `tests/inquiry-form.test.tsx`

**Interfaces:**
- Consumes: `InquiryKind`, `InquiryFieldErrors`, `inquiryDefinitions`, `gradeBandOptions`, and the four shadcn controls.
- Produces: `InquiryForm({ kind }: { kind: InquiryKind })` and JSON requests to `POST /api/inquiries`.

- [ ] **Step 1: Write failing interaction tests**

Create `tests/inquiry-form.test.tsx` using `@testing-library/user-event`. Cover:

```tsx
import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InquiryForm } from "../components/forms/inquiry-form";

afterEach(() => vi.unstubAllGlobals());

async function fillPartner() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Full name"), "Jordan Lee");
  await user.type(screen.getByLabelText("Professional role"), "Program Officer");
  await user.type(screen.getByLabelText("Work email"), "jordan@example.org");
  await user.type(screen.getByLabelText("Organization"), "Example Foundation");
  await user.click(screen.getByRole("combobox", { name: "Support interest" }));
  await user.click(screen.getByRole("option", { name: "Funding" }));
  await user.click(screen.getByLabelText("You may use these details to respond to this inquiry."));
  return user;
}

describe("InquiryForm", () => {
  it("submits a partner payload and announces stored success", async () => {
    const fetchMock = vi.fn(async () => Response.json({ reference: "11111111-1111-4111-8111-111111111111", message: "Your inquiry is safely received. We’ll be in touch." }, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("safely received"));
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({ kind: "partner", email: "jordan@example.org", interest: "funding", consent: true });
  });

  it("preserves values, associates server errors, and focuses the first invalid field", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ fieldErrors: { email: "Enter a valid work email address." } }, { status: 400 })));
    render(<InquiryForm kind="partner" />);
    const user = await fillPartner();
    await user.click(screen.getByRole("button", { name: "Send partnership inquiry" }));
    await waitFor(() => expect(screen.getByLabelText("Work email")).toHaveFocus());
    expect(screen.getByLabelText("Full name")).toHaveValue("Jordan Lee");
    expect(screen.getByText("Enter a valid work email address.")).toHaveAttribute("id", expect.stringContaining("email-error"));
  });

  it.each(["school", "partner", "collaborator"] as const)("shows the student-data boundary for %s", (kind) => {
    render(<InquiryForm kind={kind} />);
    expect(screen.getByText(/do not submit student names, responses, profiles, account details, or social-media information/i)).toBeVisible();
  });
});
```

- [ ] **Step 2: Run the form tests and confirm missing component failure**

Run `npm run test:unit -- tests/inquiry-form.test.tsx tests/design-system.test.ts`.

Expected: FAIL because `InquiryForm` does not exist.

Add this form-import assertion to `tests/design-system.test.ts` during the green implementation:

```ts
expect(source("components/forms/inquiry-form.tsx")).toMatch(/components\/ui\/(?:input|textarea|select|checkbox)/);
```

- [ ] **Step 3: Implement the controlled form and state machine**

Create `components/forms/inquiry-form.tsx`:

```tsx
"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { gradeBandOptions, inquiryDefinitions } from "@/lib/inquiries/config";
import type { InquiryField, InquiryFieldErrors, InquiryKind } from "@/lib/inquiries/types";

type Values = {
  name: string; role: string; email: string; organization: string;
  location: string; interest: string; message: string; website: string;
  gradeBands: string[]; consent: boolean;
};
type FormState =
  | { status: "idle" | "pending"; fieldErrors: InquiryFieldErrors; formError: string }
  | { status: "success"; message: string };
type ApiResult = { message?: unknown; formError?: unknown; fieldErrors?: InquiryFieldErrors };

const initialValues: Values = { name: "", role: "", email: "", organization: "", location: "", interest: "", message: "", website: "", gradeBands: [], consent: false };
const focusOrder: InquiryField[] = ["name", "role", "email", "organization", "location", "gradeBands", "interest", "message", "consent"];

export function InquiryForm({ kind }: { kind: InquiryKind }) {
  const definition = inquiryDefinitions[kind];
  const prefix = `${kind}-inquiry`;
  const [values, setValues] = useState<Values>(initialValues);
  const [startedAt] = useState(() => Date.now());
  const [state, setState] = useState<FormState>({ status: "idle", fieldErrors: {}, formError: "" });
  const successRef = useRef<HTMLDivElement>(null);
  const errors = state.status === "success" ? {} : state.fieldErrors;
  const update = <Key extends keyof Values>(key: Key, value: Values[Key]) => setValues((current) => ({ ...current, [key]: value }));
  const id = (field: InquiryField) => `${prefix}-${field}`;
  const errorId = (field: InquiryField) => `${id(field)}-error`;
  const describedBy = (field: InquiryField) => errors[field] ? errorId(field) : undefined;

  function focusFirstError(fieldErrors: InquiryFieldErrors) {
    const field = focusOrder.find((candidate) => fieldErrors[candidate]);
    if (!field) return;
    const target = field === "gradeBands" ? `${id(field)}-0` : id(field);
    requestAnimationFrame(() => document.getElementById(target)?.focus());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "pending", fieldErrors: {}, formError: "" });
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, ...values, startedAt }),
      });
      const result = await response.json().catch(() => ({})) as ApiResult;
      if (response.ok && typeof result.message === "string") {
        setState({ status: "success", message: result.message });
        requestAnimationFrame(() => successRef.current?.focus());
        return;
      }
      const fieldErrors = result.fieldErrors ?? {};
      const formError = typeof result.formError === "string" ? result.formError : "We could not submit this inquiry. Your answers are still here; please try again.";
      setState({ status: "idle", fieldErrors, formError });
      focusFirstError(fieldErrors);
    } catch {
      setState({ status: "idle", fieldErrors: {}, formError: "We could not reach the inquiry service. Your answers are still here; please try again." });
    }
  }

  if (state.status === "success") {
    return <div className="inquiry-success" ref={successRef} role="status" tabIndex={-1}><p className="index-label">Inquiry received</p><h3>Thank you for introducing yourself.</h3><p>{state.message}</p></div>;
  }

  return (
    <form aria-label={definition.accessibleName} className="inquiry-form" onSubmit={submit}>
      {state.formError ? <div className="inquiry-summary" role="alert"><strong>Check this inquiry</strong><p>{state.formError}</p></div> : null}
      <div className="inquiry-form__row">
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("name")}>Full name</label>
          <Input id={id("name")} required maxLength={120} autoComplete="name" value={values.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={describedBy("name")} />
          {errors.name ? <p className="inquiry-error" id={errorId("name")}>{errors.name}</p> : null}
        </div>
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("role")}>Professional role</label>
          <Input id={id("role")} required maxLength={120} autoComplete="organization-title" value={values.role} onChange={(event) => update("role", event.target.value)} aria-invalid={Boolean(errors.role)} aria-describedby={describedBy("role")} />
          {errors.role ? <p className="inquiry-error" id={errorId("role")}>{errors.role}</p> : null}
        </div>
      </div>
      <div className="inquiry-form__row">
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("email")}>Work email</label>
          <Input id={id("email")} type="email" required maxLength={254} autoComplete="email" value={values.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={describedBy("email")} />
          {errors.email ? <p className="inquiry-error" id={errorId("email")}>{errors.email}</p> : null}
        </div>
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("organization")}>{definition.organizationLabel}</label>
          <Input id={id("organization")} required={definition.organizationRequired} maxLength={180} autoComplete="organization" value={values.organization} onChange={(event) => update("organization", event.target.value)} aria-invalid={Boolean(errors.organization)} aria-describedby={describedBy("organization")} />
          {errors.organization ? <p className="inquiry-error" id={errorId("organization")}>{errors.organization}</p> : null}
        </div>
      </div>
      <div className="inquiry-form__row">
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("location")}>Location <span aria-hidden="true">· optional</span></label>
          <Input id={id("location")} maxLength={180} autoComplete="address-level2" value={values.location} onChange={(event) => update("location", event.target.value)} aria-invalid={Boolean(errors.location)} aria-describedby={describedBy("location")} />
          {errors.location ? <p className="inquiry-error" id={errorId("location")}>{errors.location}</p> : null}
        </div>
        <div className="inquiry-field">
          <label className="inquiry-label" htmlFor={id("interest")}>{definition.interestLabel}</label>
          <Select required value={values.interest} onValueChange={(value) => update("interest", value ?? "")}>
            <SelectTrigger id={id("interest")} aria-invalid={Boolean(errors.interest)} aria-describedby={describedBy("interest")}><SelectValue placeholder="Choose one" /></SelectTrigger>
            <SelectContent>{definition.interests.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
          </Select>
          {errors.interest ? <p className="inquiry-error" id={errorId("interest")}>{errors.interest}</p> : null}
        </div>
      </div>
      {kind === "school" ? (
        <fieldset className="inquiry-field inquiry-field--wide inquiry-options" aria-describedby={describedBy("gradeBands")}>
          <legend className="inquiry-label">Relevant grade bands</legend>
          {gradeBandOptions.map(([value, label], index) => {
            const checkboxId = `${id("gradeBands")}-${index}`;
            return <label className="inquiry-option" htmlFor={checkboxId} key={value}><Checkbox id={checkboxId} checked={values.gradeBands.includes(value)} onCheckedChange={(checked) => update("gradeBands", checked ? [...values.gradeBands, value] : values.gradeBands.filter((item) => item !== value))} /><span>{label}</span></label>;
          })}
          {errors.gradeBands ? <p className="inquiry-error" id={errorId("gradeBands")}>{errors.gradeBands}</p> : null}
        </fieldset>
      ) : null}
      <div className="inquiry-field inquiry-field--wide">
        <label className="inquiry-label" htmlFor={id("message")}>What would a useful next conversation cover? <span aria-hidden="true">· optional</span></label>
        <Textarea id={id("message")} maxLength={2_000} rows={6} value={values.message} onChange={(event) => update("message", event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={describedBy("message")} />
        <span className="inquiry-count">{values.message.length} / 2,000</span>
        {errors.message ? <p className="inquiry-error" id={errorId("message")}>{errors.message}</p> : null}
      </div>
      <div className="inquiry-privacy">
        <strong>Professional inquiries only.</strong>
        <p>Do not submit student names, responses, profiles, account details, or social-media information.</p>
      </div>
      <div className="inquiry-honeypot" aria-hidden="true">
        <label htmlFor={`${prefix}-website`}>Website</label><Input id={`${prefix}-website`} name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(event) => update("website", event.target.value)} />
      </div>
      <div className="inquiry-actions">
        <label className="inquiry-option" htmlFor={id("consent")}><Checkbox id={id("consent")} required checked={values.consent} onCheckedChange={(checked) => update("consent", checked)} aria-invalid={Boolean(errors.consent)} aria-describedby={describedBy("consent")} /><span>You may use these details to respond to this inquiry.</span></label>
        {errors.consent ? <p className="inquiry-error" id={errorId("consent")}>{errors.consent}</p> : null}
        <Button aria-busy={state.status === "pending"} disabled={state.status === "pending"} size="lg" type="submit">{state.status === "pending" ? "Sending inquiry" : definition.submitLabel}</Button>
      </div>
      <span aria-live="polite" className="sr-only">{state.status === "pending" ? "Sending inquiry" : ""}</span>
    </form>
  );
}
```

Keep the final component strict and suppression-free. Reset neither values nor `startedAt` on failure, and never show the returned database UUID.

- [ ] **Step 4: Verify form behavior and commit**

Run:

```bash
npm run test:unit -- tests/inquiry-form.test.tsx tests/design-system.test.ts
npm run lint
```

Expected: form and design tests PASS; lint reports no hook, accessibility, or type issue.

Commit:

```bash
git add components/forms/inquiry-form.tsx tests/inquiry-form.test.tsx
git commit -m "feat: build tailored inquiry form"
```

---

### Task 7: Integrate Every Inquiry Action and Route

**Files:**
- Modify: `app/schools/page.tsx`
- Modify: `app/partners/page.tsx`
- Modify: `app/contact/page.tsx`
- Modify: `app/curriculum/page.tsx`
- Modify: `app/impact/page.tsx`
- Modify: `app/faq/page.tsx`
- Modify: `app/about/page.tsx`
- Modify: `content/site.ts`
- Modify: `tests/public-routes.test.tsx`
- Modify: `tests/rendered-html.test.mjs`

**Interfaces:**
- Consumes: `InquiryForm` and canonical anchors.
- Produces: visible School, Partner, and Collaborator forms at the approved destinations with no remaining mailto inquiry action.

- [ ] **Step 1: Replace mailto and old-destination assertions with failing form-placement tests**

Update `tests/public-routes.test.tsx` to assert:

```tsx
it("places each tailored inquiry in its approved route", () => {
  const school = render(<SchoolsPage />);
  expect(screen.getByRole("form", { name: "School inquiry" })).toBeVisible();
  expect(document.querySelector("#inquiry")).toContainElement(screen.getByRole("form", { name: "School inquiry" }));
  school.unmount();

  const partner = render(<PartnersPage />);
  expect(screen.getByRole("form", { name: "Funder and partner inquiry" })).toBeVisible();
  partner.unmount();

  render(<ContactPage />);
  expect(screen.getByRole("form", { name: "Collaborator inquiry" })).toBeVisible();
  expect(screen.getByRole("link", { name: /school inquiry/i })).toHaveAttribute("href", "/schools#inquiry");
  expect(screen.getByRole("link", { name: /partnership inquiry/i })).toHaveAttribute("href", "/partners#inquiry");
});

it("removes mailto inquiry actions", () => {
  render(<ContactPage />);
  expect(document.querySelector('a[href^="mailto:"]')).not.toBeInTheDocument();
});
```

Update rendered-HTML assertions to require the three form accessible names on their respective routes and to reject `mailto:` within Contact's rendered HTML.

- [ ] **Step 2: Run route tests and confirm expected failures**

Run `npm run test:unit -- tests/public-routes.test.tsx`.

Expected: FAIL because Schools and Partners still render CTA links and Contact still renders mailto actions.

- [ ] **Step 3: Embed the school and partner forms**

Replace each route's final `#inquiry` CTA wrapper with a semantic `section`:

```tsx
<section className="section-block inquiry-chapter" data-tone="yellow" id="inquiry">
  <div className="site-shell inquiry-layout">
    <div className="inquiry-layout__intro">
      <SectionHeading index="05 / Inquiry" title="Could your school be one of the first five?" body="Share the context needed for a focused founding-pilot conversation." />
    </div>
    <InquiryForm kind="school" />
  </div>
</section>
```

Use `data-tone="coral"`, index `05 / Inquiry`, title `Help make responsible development possible.`, and `<InquiryForm kind="partner" />` on Partners. Remove the now-unused `CtaBanner` imports from those pages.

- [ ] **Step 4: Rewrite Contact as a directory plus collaborator form**

Keep the three existing audience portals and Spatial Contact scene. Replace mailto actions with:

- school: `/schools#inquiry`, label `Open the school inquiry`;
- partner: `/partners#inquiry`, label `Open the partnership inquiry`;
- collaborator: `#collaborate`, label `Introduce yourself`.

Change the portal section IDs to `school-pathway`, `partner-pathway`, and `collaborate-pathway` before assigning `id="collaborate"` to the form section; the finished page must contain no duplicate ID.

Change hero body to `Choose the pathway that fits. Each form collects only the professional context needed for a focused next conversation.` and status to `Professional inquiry pathways`.

Replace the future-form sentence with the permanent privacy boundary, then add:

```tsx
<section className="section-block inquiry-chapter" data-tone="mint" id="collaborate">
  <div className="site-shell inquiry-layout">
    <div className="inquiry-layout__intro">
      <SectionHeading index="04 / Introduce yourself" title="Bring useful expertise into the work." body="Tell us how your experience could support responsible curriculum, research, or implementation." />
    </div>
    <InquiryForm kind="collaborator" />
  </div>
</section>
```

- [ ] **Step 5: Canonicalize every cross-route action**

Set school destinations to `/schools#inquiry`, partner destinations to `/partners#inquiry`, and collaborator destinations to `/contact#collaborate`. Preserve header `/contact`. Search with:

```bash
rg -n 'contact#school|contact#partner|mailto:' app components content
```

Expected: no stale school/partner contact anchors or mailto inquiry actions remain.

- [ ] **Step 6: Verify route contracts and commit**

Run:

```bash
npm run test:unit -- tests/public-routes.test.tsx tests/inquiry-form.test.tsx
npm test
```

Expected: DOM and native rendered-route suites PASS with all three forms present at their approved anchors.

Commit:

```bash
git add app/schools/page.tsx app/partners/page.tsx app/contact/page.tsx app/curriculum/page.tsx app/impact/page.tsx app/faq/page.tsx app/about/page.tsx content/site.ts tests/public-routes.test.tsx tests/rendered-html.test.mjs
git commit -m "feat: connect inquiry forms across routes"
```

---

### Task 8: Add Responsive Browser Coverage and Complete the Local Gate

**Files:**
- Create: `tests/inquiry-responsive.spec.ts`
- Modify: `playwright.config.ts`
- Modify: `tests/design-system.test.ts`
- Modify: `README.md`

**Interfaces:**
- Consumes: complete forms and `/api/inquiries` client contract.
- Produces: browser verification for all three forms without requiring a live database during local CI.

- [ ] **Step 1: Add failing browser tests with deterministic API interception**

Create `tests/inquiry-responsive.spec.ts`:

```ts
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const paths = [
  { path: "/schools#inquiry", form: "School inquiry" },
  { path: "/partners#inquiry", form: "Funder and partner inquiry" },
  { path: "/contact#collaborate", form: "Collaborator inquiry" },
] as const;
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
] as const;

for (const route of paths) {
  for (const viewport of viewports) {
    test(`${route.form} is responsive at ${viewport.name}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      await page.setViewportSize(viewport);
      await page.goto(route.path);
      await expect(page.getByRole("form", { name: route.form })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      if (viewport.name === "mobile") {
        const controls = page.getByRole("form", { name: route.form }).locator('input:not([type="checkbox"]):not([tabindex="-1"]), textarea, [data-slot="select-trigger"], button[type="submit"]');
        for (let index = 0; index < await controls.count(); index += 1) {
          const box = await controls.nth(index).boundingBox();
          expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
        }
      }
      expect(errors).toEqual([]);
    });
  }
}

async function fillShared(page: Page, formName: string) {
  const form = page.getByRole("form", { name: formName });
  await form.getByLabel("Full name").fill("Deployment Test Adult");
  await form.getByLabel("Professional role").fill("Program Lead");
  await form.getByLabel("Work email").fill("adult@example.org");
  const organization = form.getByLabel(/^(School or district|Organization|Organization, if applicable)$/);
  await organization.fill("Example Organization");
  await form.getByRole("combobox").press("Enter");
  await page.getByRole("option").first().press("Enter");
  if (formName === "School inquiry") await form.getByLabel("Grades 6–8").press("Space");
  await form.getByLabel("You may use these details to respond to this inquiry.").press("Space");
  return form;
}

for (const route of paths) {
  test(`${route.form} submits by keyboard and announces stored success`, async ({ page }) => {
    await page.route("**/api/inquiries", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 150));
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ reference: "11111111-1111-4111-8111-111111111111", message: "Your inquiry is safely received. We’ll be in touch." }) });
    });
    await page.goto(route.path);
    const form = await fillShared(page, route.form);
    await form.getByRole("button", { name: /send|introduce/i }).press("Enter");
    await expect(form.getByRole("button", { name: "Sending inquiry" })).toBeDisabled();
    await expect(page.getByRole("status")).toContainText("safely received");
  });
}

test("server field errors preserve values and focus email", async ({ page }) => {
  await page.route("**/api/inquiries", (route) => route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ fieldErrors: { email: "Enter a valid work email address." } }) }));
  await page.goto("/partners#inquiry");
  const form = await fillShared(page, "Funder and partner inquiry");
  await form.getByRole("button", { name: "Send partnership inquiry" }).click();
  await expect(form.getByLabel("Work email")).toBeFocused();
  await expect(form.getByLabel("Full name")).toHaveValue("Deployment Test Adult");
});

test("inquiry transitions stop under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/contact#collaborate");
  const milliseconds = await page.getByLabel("Full name").evaluate((element) => {
    const duration = getComputedStyle(element).transitionDuration;
    return duration.endsWith("ms") ? Number.parseFloat(duration) : Number.parseFloat(duration) * 1_000;
  });
  expect(milliseconds).toBeLessThanOrEqual(0.01);
});
```

Use non-student test data only.

- [ ] **Step 2: Include both browser files in Playwright configuration**

Change `testMatch` to:

```ts
testMatch: ["spatial-responsive.spec.ts", "inquiry-responsive.spec.ts"],
```

- [ ] **Step 3: Extend privacy and server-boundary design guards**

Add assertions that:

```ts
it("keeps inquiry persistence and secrets out of client source", () => {
  const formSource = source("components/forms/inquiry-form.tsx");
  expect(formSource).not.toMatch(/DATABASE_URL|RESEND_API_KEY|@neondatabase|drizzle-orm|lib\/inquiries\/repository/);
  expect(source("db/schema.ts")).not.toMatch(/student|ip_address|user_agent|fingerprint|analytics/i);
});
```

Update README with exact Vercel environment names, migration commands, verified-sender requirement, and the prohibition on student data.

- [ ] **Step 4: Run every local quality gate**

Run in this order:

```bash
npm run test:unit
npm run lint
npm run build
npm test
npx playwright test
git diff --check
git status --short
```

Expected:

- all unit/component tests PASS;
- lint exits 0;
- native Next build exits 0 without application warnings;
- every rendered route passes;
- both Playwright files pass across all configured viewports and interactions;
- diff check is clean;
- only intended Task 8 files are modified.

- [ ] **Step 5: Commit the browser and deployment-readiness gate**

```bash
git add tests/inquiry-responsive.spec.ts playwright.config.ts tests/design-system.test.ts README.md
git commit -m "test: verify inquiry forms end to end"
```

---

### Task 9: Provision Vercel, Neon, Resend, and Run the Production Smoke Path

**Files:**
- Create locally through Vercel linking: `.vercel/project.json` (ignored; never commit)
- Create locally through environment pull: `.env.local` and `.env.production.local` (ignored; never commit)
- Modify only if deployment diagnostics require an application fix: the smallest affected source/test file.

**Interfaces:**
- Consumes: clean Task 8 branch, connected Vercel account, Neon Marketplace resource, verified Resend sender.
- Produces: linked Vercel project, migrated preview/production database, configured server environment, preview deployment, and one verified smoke inquiry.

- [ ] **Step 1: Discover or create the Vercel project**

Use the connected Vercel tools to list teams and projects. Reuse the project only if its repository/name clearly identifies The Thoughtful Feed; otherwise deploy this worktree as a new preview project named `the-thoughtful-feed`. Confirm `.vercel/project.json` points to that exact project and remains ignored.

- [ ] **Step 2: Add and connect Neon through Vercel Marketplace**

Prefer the Vercel dashboard/Marketplace resource flow or the equivalent CLI flow:

```bash
npx vercel@latest integration add neon
npx vercel@latest integration resource connect
```

Select the linked Thoughtful Feed project and connect the resource without an environment-variable prefix so the integration supplies `DATABASE_URL`. If the Marketplace asks the account owner to accept provider terms or billing, pause at that authorization screen and report the exact required click; do not create an unrelated external database.

- [ ] **Step 3: Pull preview environment and apply the committed migration**

Run:

```bash
npx vercel@latest env pull .env.local --environment=preview --yes
npm run db:migrate
npx vercel@latest env pull .env.production.local --environment=production --yes
DOTENV_CONFIG_PATH=.env.production.local npm run db:migrate
```

Expected: both ignored files contain their environment's `DATABASE_URL`, and Drizzle reports the committed migration applied successfully to the intended Preview and Production resources. Do not print either connection string.

- [ ] **Step 4: Configure Resend values securely**

Add `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, and `INQUIRY_TO_EMAIL=zahy@sas.upenn.edu` to Preview and Production through Vercel's environment UI or interactive `vercel env add`. Set `SITE_URL` to the canonical custom origin in Production; preview deployments also accept their own request origin. Never put secret values in shell history, source, screenshots, logs, or the plan. `INQUIRY_FROM_EMAIL` must use a sender domain already verified by Resend; if none exists, pause for account-owner domain verification.

- [ ] **Step 5: Deploy and inspect the preview**

Deploy the current worktree through the connected Vercel deployment tool. Inspect build logs and runtime errors. Verify all eight routes return 200 and `/api/inquiries` rejects an invalid payload with `400` without exposing stack traces.

- [ ] **Step 6: Submit one deliberate smoke inquiry**

Use the preview Collaborator form with:

- name: `Thoughtful Feed Deployment Check`;
- role: `Technical verification`;
- email: `zahy@sas.upenn.edu`;
- organization: `The Thoughtful Feed`;
- expertise: `Another relevant specialty`;
- message: `Consented production-path verification; contains no student data.`;
- consent checked.

Expected: the browser shows stored success, the Neon row has `kind=collaborator`, and `notification_status=sent` after Resend acceptance.

- [ ] **Step 7: Verify delivery and remove only the resolved smoke row**

Confirm delivery to `zahy@sas.upenn.edu` through the recipient inbox or Resend delivery log. Resolve the exact UUID from the smoke row before deleting it. Delete only that UUID after delivery is confirmed; do not use a broad email-only delete. Report that the test record was removed and cannot be recovered through the application.

- [ ] **Step 8: Re-run the final gate on the deployed head**

Run:

```bash
npm run test:unit
npm run lint
npm run build
npm test
npx playwright test
git diff --check
git status --short
```

Expected: all local gates PASS, the worktree is clean, the Vercel preview is healthy, Neon is migrated, and verified notification delivery is documented without exposing secrets or inquiry content beyond the deliberate smoke record.

If preview diagnostics uncover an application defect, return to the task that owns that interface, add a failing regression test, implement the smallest fix, run that task's full gate, and commit only the paths reported by `git status` with message `fix: resolve Vercel inquiry deployment issue`. Never stage unrelated files.

---

## Final Review Checklist

- [ ] All three forms render only at their approved stable anchors.
- [ ] All inquiry actions resolve to school, partner, or collaborator forms; no mailto inquiry action remains.
- [ ] Valid inquiry storage precedes notification in code and tests.
- [ ] Email failure after storage returns visitor success and records failure.
- [ ] Database failure returns recoverable failure and never claims receipt.
- [ ] Student data, IP addresses, tracking identifiers, and client secrets are absent from schema and requests.
- [ ] Neon initializes lazily and the native Next build passes without environment values.
- [ ] New shadcn interactive primitives use Base UI and no Card/Radix composition appears.
- [ ] Forms preserve values, focus errors, announce pending/success, and meet responsive/mobile constraints.
- [ ] Native Next rendered-route coverage replaces the Cloudflare worker harness without reducing route assertions.
- [ ] Vercel preview, Neon migration, deliberate smoke storage, and Resend delivery are verified before deployment handoff.
