import { describe, expect, it, vi } from "vitest";
import { createInquiryHandler } from "../lib/inquiries/handler";
import type { InquiryRepository } from "../lib/inquiries/repository";

const now = 1_800_000_000_000;
const payload = { kind: "partner", name: "Jordan Lee", role: "Program Officer", email: "jordan@example.org", organization: "Example Foundation", location: "", gradeBands: [], interest: "funding", message: "Interested in the first cohort.", consent: true, website: "", startedAt: now - 5_000 };
const request = (body: unknown, headers = {}) => new Request("https://thoughtful.example/api/inquiries", { method: "POST", headers: { "content-type": "application/json", origin: "https://thoughtful.example", ...headers }, body: JSON.stringify(body) });

function repository(overrides: Partial<InquiryRepository> = {}): InquiryRepository {
  return {
    countRecentByEmail: vi.fn(async () => 0),
    create: vi.fn(async (value) => ({ ...value, id: "11111111-1111-4111-8111-111111111111", createdAt: new Date(now) })),
    setNotificationStatus: vi.fn(async () => undefined),
    ...overrides,
  };
}

describe("inquiry handler", () => {
  it("stores before notifying and records sent status", async () => {
    const events: string[] = [];
    const repo = repository({ create: vi.fn(async (value) => { events.push("stored"); return { ...value, id: "11111111-1111-4111-8111-111111111111", createdAt: new Date(now) }; }), setNotificationStatus: vi.fn(async (_id, status) => { events.push(status); }) });
    const handle = createInquiryHandler({ repository: repo, notify: vi.fn(async () => { events.push("notified"); return "sent"; }), now: () => now, isOriginAllowed: () => true });
    expect((await handle(request(payload))).status).toBe(201);
    expect(events).toEqual(["stored", "notified", "sent"]);
  });

  it("returns stored success and records failed when notification throws", async () => {
    const repo = repository();
    const response = await createInquiryHandler({ repository: repo, notify: vi.fn(async () => { throw new Error("mail unavailable"); }), now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(201);
    expect(repo.setNotificationStatus).toHaveBeenCalledWith(expect.any(String), "failed");
  });

  it("returns 503 and never notifies when storage fails", async () => {
    const notify = vi.fn(async () => "sent" as const);
    const response = await createInquiryHandler({ repository: repository({ create: vi.fn(async () => { throw new Error("database unavailable"); }) }), notify, now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(503);
    expect(notify).not.toHaveBeenCalled();
  });

  it("returns 503 when the throttle lookup is unavailable", async () => {
    const repo = repository({ countRecentByEmail: vi.fn(async () => { throw new Error("database unavailable"); }) });
    const response = await createInquiryHandler({ repository: repo, notify: vi.fn(async () => "sent" as const), now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(503);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it("records not_configured without failing stored success", async () => {
    const repo = repository();
    const response = await createInquiryHandler({ repository: repo, notify: vi.fn(async () => "not_configured" as const), now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(201);
    expect(repo.setNotificationStatus).toHaveBeenCalledWith(expect.any(String), "not_configured");
  });

  it("rejects a non-JSON request", async () => {
    const handle = createInquiryHandler({ repository: repository(), notify: vi.fn(async () => "sent" as const), now: () => now, isOriginAllowed: () => true });
    const response = await handle(new Request("https://thoughtful.example/api/inquiries", { method: "POST", headers: { "content-type": "text/plain" }, body: "not json" }));
    expect(response.status).toBe(400);
  });

  it.each([["origin", 403], ["throttle", 429], ["payload", 413], ["validation", 400]] as const)("returns the required %s response", async (scenario, status) => {
    const repo = repository(scenario === "throttle" ? { countRecentByEmail: vi.fn(async () => 3) } : {});
    const handle = createInquiryHandler({ repository: repo, notify: vi.fn(async () => "sent" as const), now: () => now, isOriginAllowed: () => scenario !== "origin", maxBytes: scenario === "payload" ? 4 : 32_768 });
    const body = scenario === "validation" ? { ...payload, consent: false } : payload;
    expect((await handle(request(body))).status).toBe(status);
  });

  it("silently accepts a populated honeypot without storage or notification", async () => {
    const repo = repository(); const notify = vi.fn(async () => "sent" as const);
    const response = await createInquiryHandler({ repository: repo, notify, now: () => now, isOriginAllowed: () => true })(request({ ...payload, website: "spam.example" }));
    expect(response.status).toBe(201);
    expect(repo.create).not.toHaveBeenCalled();
    expect(notify).not.toHaveBeenCalled();
  });
});
