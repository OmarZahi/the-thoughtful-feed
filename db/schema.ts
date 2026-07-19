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
