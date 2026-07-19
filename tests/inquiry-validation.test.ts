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
