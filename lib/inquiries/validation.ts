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
