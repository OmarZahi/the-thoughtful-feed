import { Resend } from "resend";
import type { NotificationResult, StoredInquiry } from "./types";

export async function notifyInquiry(record: StoredInquiry, signal: AbortSignal): Promise<NotificationResult> {
  if (signal.aborted) throw signal.reason;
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
