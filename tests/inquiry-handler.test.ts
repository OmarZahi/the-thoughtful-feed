import { describe, expect, it, vi } from "vitest";
import { createInquiryHandler, sameOrigin } from "../lib/inquiries/handler";
import type { InquiryRepository } from "../lib/inquiries/repository";
import type { StoredInquiry } from "../lib/inquiries/types";

const now = 1_800_000_000_000;
const payload = { kind: "partner", name: "Jordan Lee", role: "Program Officer", email: "jordan@example.org", organization: "Example Foundation", location: "", gradeBands: [], interest: "funding", message: "Interested in the first cohort.", consent: true, website: "", startedAt: now - 5_000 };
const request = (body: unknown, headers = {}) => new Request("https://thoughtful.example/api/inquiries", { method: "POST", headers: { "content-type": "application/json", origin: "https://thoughtful.example", ...headers }, body: JSON.stringify(body) });

function repository(overrides: Partial<InquiryRepository> = {}): InquiryRepository {
  return {
    createIfAllowed: vi.fn(async (value) => ({ ...value, id: "11111111-1111-4111-8111-111111111111", createdAt: new Date(now) })),
    setNotificationStatus: vi.fn(async () => undefined),
    ...overrides,
  };
}

function serializedRepository(): InquiryRepository {
  const records: StoredInquiry[] = [];
  let tail = Promise.resolve();

  return {
    async createIfAllowed(value, since) {
      const operation = tail.then(async () => {
        await Promise.resolve();
        if (records.filter((record) => record.email === value.email && record.createdAt >= since).length >= 3) return null;
        const stored = { ...value, id: `11111111-1111-4111-8111-${String(records.length + 1).padStart(12, "0")}`, createdAt: new Date(now) };
        records.push(stored);
        return stored;
      });
      tail = operation.then(() => undefined, () => undefined);
      return operation;
    },
    async setNotificationStatus() {},
  };
}

describe("inquiry handler", () => {
  it("allows only the request or configured production origin", () => {
    const previousNodeEnv = process.env.NODE_ENV;
    const previousSiteUrl = process.env.SITE_URL;
    process.env.NODE_ENV = "production";

    try {
      const requestUrl = "https://thoughtful.example/api/inquiries";
      const productionRequest = (origin?: string) => new Request(requestUrl, {
        headers: origin ? { origin } : {},
      });

      delete process.env.SITE_URL;
      expect(sameOrigin(productionRequest())).toBe(false);
      expect(sameOrigin(productionRequest("https://other.example"))).toBe(false);
      expect(sameOrigin(productionRequest("https://thoughtful.example"))).toBe(true);

      process.env.SITE_URL = "https://www.thoughtful.example/path";
      expect(sameOrigin(productionRequest("https://www.thoughtful.example"))).toBe(true);

      process.env.SITE_URL = "not a URL";
      expect(sameOrigin(productionRequest("https://www.thoughtful.example"))).toBe(false);
      expect(sameOrigin(productionRequest("not a URL"))).toBe(false);
    } finally {
      if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = previousNodeEnv;
      if (previousSiteUrl === undefined) delete process.env.SITE_URL;
      else process.env.SITE_URL = previousSiteUrl;
    }
  });

  it("stores before notifying and records sent status", async () => {
    const events: string[] = [];
    const repo = repository({ createIfAllowed: vi.fn(async (value) => { events.push("stored"); return { ...value, id: "11111111-1111-4111-8111-111111111111", createdAt: new Date(now) }; }), setNotificationStatus: vi.fn(async (_id, status) => { events.push(status); }) });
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

  it("returns stored success and records failed when notification exceeds its timeout", async () => {
    const repo = repository();
    const notify = vi.fn((_record: StoredInquiry, signal?: AbortSignal) => new Promise<never>((_resolve, reject) => {
      signal?.addEventListener("abort", () => reject(signal.reason), { once: true });
    }));
    const handle = createInquiryHandler({
      repository: repo,
      notify,
      now: () => now,
      isOriginAllowed: () => true,
      notificationTimeoutMs: 0,
    });

    let guard: ReturnType<typeof setTimeout>;
    const deadline = new Promise<never>((_resolve, reject) => {
      guard = setTimeout(() => reject(new Error("notification withheld the stored success")), 100);
    });
    const response = await Promise.race([handle(request(payload)), deadline]);
    clearTimeout(guard!);

    expect(response.status).toBe(201);
    expect(notify).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ aborted: true }));
    expect(repo.setNotificationStatus).toHaveBeenCalledWith(expect.any(String), "failed");
  });

  it("returns stored success when a notification ignores its abort signal", async () => {
    const repo = repository();
    const notify = vi.fn(() => new Promise<never>(() => {}));
    const handle = createInquiryHandler({
      repository: repo,
      notify,
      now: () => now,
      isOriginAllowed: () => true,
      notificationTimeoutMs: 0,
    });

    let guard: ReturnType<typeof setTimeout>;
    const deadline = new Promise<never>((_resolve, reject) => {
      guard = setTimeout(() => reject(new Error("notification withheld the stored success")), 100);
    });
    const response = await Promise.race([handle(request(payload)), deadline]);
    clearTimeout(guard!);

    expect(response.status).toBe(201);
    expect(repo.setNotificationStatus).toHaveBeenCalledWith(expect.any(String), "failed");
  });

  it("returns 503 and never notifies when storage fails", async () => {
    const notify = vi.fn(async () => "sent" as const);
    const response = await createInquiryHandler({ repository: repository({ createIfAllowed: vi.fn(async () => { throw new Error("database unavailable"); }) }), notify, now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(503);
    expect(notify).not.toHaveBeenCalled();
  });

  it("returns 429 without notifying when atomic persistence declines the inquiry", async () => {
    const repo = repository({ createIfAllowed: vi.fn(async () => null) });
    const notify = vi.fn(async () => "sent" as const);
    const response = await createInquiryHandler({ repository: repo, notify, now: () => now, isOriginAllowed: () => true })(request(payload));
    expect(response.status).toBe(429);
    expect(notify).not.toHaveBeenCalled();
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

  it.each([["origin", 403], ["payload", 413], ["validation", 400]] as const)("returns the required %s response", async (scenario, status) => {
    const repo = repository();
    const handle = createInquiryHandler({ repository: repo, notify: vi.fn(async () => "sent" as const), now: () => now, isOriginAllowed: () => scenario !== "origin", maxBytes: scenario === "payload" ? 4 : 32_768 });
    const body = scenario === "validation" ? { ...payload, consent: false } : payload;
    expect((await handle(request(body))).status).toBe(status);
  });

  it("silently accepts a populated honeypot without storage or notification", async () => {
    const repo = repository(); const notify = vi.fn(async () => "sent" as const);
    const response = await createInquiryHandler({ repository: repo, notify, now: () => now, isOriginAllowed: () => true })(request({ ...payload, website: "spam.example" }));
    expect(response.status).toBe(201);
    expect(repo.createIfAllowed).not.toHaveBeenCalled();
    expect(notify).not.toHaveBeenCalled();
  });

  it("cancels body streaming as soon as the byte limit is exceeded", async () => {
    let cancelled = false;
    let pulls = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulls += 1;
        if (pulls === 1) controller.enqueue(new TextEncoder().encode("123456789"));
        else controller.close();
      },
      cancel() {
        cancelled = true;
      },
    }, { highWaterMark: 0 });
    const streamedRequest = new Request("https://thoughtful.example/api/inquiries", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://thoughtful.example" },
      body,
      duplex: "half",
    } as RequestInit & { duplex: "half" });
    const handle = createInquiryHandler({ repository: repository(), notify: vi.fn(async () => "sent" as const), now: () => now, isOriginAllowed: () => true, maxBytes: 8 });

    const response = await handle(streamedRequest);

    expect(response.status).toBe(413);
    expect(cancelled).toBe(true);
    expect(pulls).toBe(1);
  });

  it("admits at most three concurrent inquiries for one normalized email", async () => {
    const notify = vi.fn(async () => "sent" as const);
    const handle = createInquiryHandler({ repository: serializedRepository(), notify, now: () => now, isOriginAllowed: () => true });

    const responses = await Promise.all(Array.from({ length: 8 }, () => handle(request({ ...payload, email: " JORDAN@EXAMPLE.ORG " }))));

    expect(responses.map((response) => response.status).sort()).toEqual([201, 201, 201, 429, 429, 429, 429, 429]);
    expect(notify).toHaveBeenCalledTimes(3);
  });
});
