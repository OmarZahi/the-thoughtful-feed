CREATE TYPE "public"."inquiry_kind" AS ENUM('school', 'partner', 'collaborator');--> statement-breakpoint
CREATE TYPE "public"."notification_status" AS ENUM('pending', 'sent', 'failed', 'not_configured');--> statement-breakpoint
CREATE TABLE "inquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "inquiry_kind" NOT NULL,
	"name" text NOT NULL,
	"role" text NOT NULL,
	"email" text NOT NULL,
	"organization" text DEFAULT '' NOT NULL,
	"location" text DEFAULT '' NOT NULL,
	"grade_bands" text[] DEFAULT '{}'::text[] NOT NULL,
	"interest" text NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"consent" boolean NOT NULL,
	"notification_status" "notification_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "inquiries_email_created_idx" ON "inquiries" USING btree ("email","created_at");