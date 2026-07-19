import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createNeonInquiryRepository } from "../lib/inquiries/repository";

const database = vi.hoisted(() => ({
  statements: [] as unknown[],
  execute: vi.fn((statement: unknown) => {
    database.statements.push(statement);
    return statement;
  }),
  batch: vi.fn(),
}));

vi.mock("../db", () => ({ getDb: () => database }));

const value = {
  kind: "partner" as const,
  name: "Jordan Lee",
  role: "Program Officer",
  email: "jordan@example.org",
  organization: "Example Foundation",
  location: "",
  gradeBands: [],
  interest: "funding",
  message: "Interested in the first cohort.",
  consent: true as const,
};
const since = new Date("2027-01-15T06:00:00.000Z");
const createdAt = new Date("2027-01-15T06:30:00.000Z");

describe("Neon inquiry repository", () => {
  beforeEach(() => {
    database.statements.length = 0;
    database.batch.mockReset();
  });

  it("serializes admission and conditional insert in one PostgreSQL transaction", async () => {
    database.batch.mockResolvedValue([
      { rows: [{ pg_advisory_xact_lock: null }] },
      { rows: [{ id: "11111111-1111-4111-8111-111111111111", createdAt: createdAt.toISOString() }] },
    ]);

    const stored = await createNeonInquiryRepository().createIfAllowed(value, since);

    expect(database.batch).toHaveBeenCalledOnce();
    expect(database.batch).toHaveBeenCalledWith(database.statements);
    expect(database.statements).toHaveLength(2);

    const dialect = new PgDialect();
    const [lock, insert] = database.statements.map((statement) => dialect.sqlToQuery(statement as SQL));
    expect(lock.sql).toContain("pg_advisory_xact_lock(hashtextextended(");
    expect(lock.params).toContain(value.email);
    expect(insert.sql).toContain('insert into "inquiries"');
    expect(insert.sql).toContain('from "inquiries"');
    expect(insert.sql).toContain('"created_at" >=');
    expect(insert.sql).toContain("< 3");
    expect(insert.params).toContain(value.email);
    expect(insert.params).toContain(since);
    expect(stored).toEqual({ ...value, id: "11111111-1111-4111-8111-111111111111", createdAt });
  });

  it("returns null when the transaction declines the fourth recent inquiry", async () => {
    database.batch.mockResolvedValue([
      { rows: [{ pg_advisory_xact_lock: null }] },
      { rows: [] },
    ]);

    await expect(createNeonInquiryRepository().createIfAllowed(value, since)).resolves.toBeNull();
  });
});
