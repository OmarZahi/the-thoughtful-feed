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
