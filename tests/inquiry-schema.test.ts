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
    expect(config.columns.map((column) => column.name)).not.toEqual(
      expect.arrayContaining(["ip_address", "user_agent", "started_at", "website"]),
    );
  });
});
