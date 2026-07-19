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
      const lock = db.execute(sql`
        select pg_advisory_xact_lock(hashtextextended(${value.email}, 0))
      `);
      const insert = db.execute(sql<{ id: string; createdAt: Date | string }>`
        insert into "inquiries" (
          "kind", "name", "role", "email", "organization", "location",
          "grade_bands", "interest", "message", "consent"
        )
        select
          ${value.kind}::"inquiry_kind", ${value.name}, ${value.role}, ${value.email},
          ${value.organization}, ${value.location}, ${gradeBands}, ${value.interest},
          ${value.message}, ${value.consent}
        where (
          select count(*)
          from "inquiries"
          where "email" = ${value.email} and "created_at" >= ${since}
        ) < 3
        returning "id", "created_at" as "createdAt"
      `);
      const [, insertion] = await db.batch([lock, insert]);
      const row = insertion.rows[0] as { id: string; createdAt: Date | string } | undefined;
      if (!row) return null;
      return {
        ...value,
        id: row.id,
        createdAt: row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt),
      };
    },
    async setNotificationStatus(id, status) {
      await db.update(inquiries).set({ notificationStatus: status }).where(eq(inquiries.id, id));
    },
  };
}
