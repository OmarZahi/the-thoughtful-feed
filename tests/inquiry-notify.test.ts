import { afterEach, describe, expect, it, vi } from "vitest";
import { notifyInquiry } from "../lib/inquiries/notify";
import type { StoredInquiry } from "../lib/inquiries/types";

const inquiry: StoredInquiry = {
  id: "11111111-1111-4111-8111-111111111111",
  createdAt: new Date("2026-07-19T00:00:00.000Z"),
  kind: "partner",
  name: "Jordan Lee",
  role: "Program Officer",
  email: "jordan@example.org",
  organization: "Example Foundation",
  location: "",
  gradeBands: [],
  interest: "funding",
  message: "Interested in the first cohort.",
  consent: true,
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("notifyInquiry", () => {
  it("forwards its abort signal to an in-flight Resend fetch", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("INQUIRY_FROM_EMAIL", "inquiries@example.org");
    const fetchMock = vi.fn((_url: string | URL | Request, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    }));
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    const notification = notifyInquiry(inquiry, controller.signal);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect((fetchMock.mock.calls[0]?.[1] as RequestInit).signal).toBe(controller.signal);
    controller.abort();

    await expect(notification).rejects.toThrow("Unable to fetch data");
    expect(controller.signal.aborted).toBe(true);
  });
});
