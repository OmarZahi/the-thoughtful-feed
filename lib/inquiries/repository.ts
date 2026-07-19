import { and, eq, gte } from "drizzle-orm";
import { getDb } from "../../db";
import { inquiries } from "../../db/schema";
import type { NormalizedInquiry, NotificationStatus, StoredInquiry } from "./types";

export interface InquiryRepository {
  countRecentByEmail(email: string, since: Date): Promise<number>;
  create(value: NormalizedInquiry): Promise<StoredInquiry>;
  setNotificationStatus(id: string, status: NotificationStatus): Promise<void>;
}

export function createNeonInquiryRepository(): InquiryRepository {
  const db = getDb();

  return {
    async countRecentByEmail(email, since) {
      const rows = await db.select({ id: inquiries.id }).from(inquiries)
        .where(and(eq(inquiries.email, email), gte(inquiries.createdAt, since))).limit(3);
      return rows.length;
    },
    async create(value) {
      const [row] = await db.insert(inquiries).values(value)
        .returning({ id: inquiries.id, createdAt: inquiries.createdAt });
      if (!row) throw new Error("Inquiry insert returned no row.");
      return { ...value, ...row };
    },
    async setNotificationStatus(id, status) {
      await db.update(inquiries).set({ notificationStatus: status }).where(eq(inquiries.id, id));
    },
  };
}
