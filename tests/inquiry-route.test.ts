import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "../app/api/inquiries/route";

const payload = {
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
  website: "",
  startedAt: Date.now() - 5_000,
};

function request(body: string, contentType = "application/json", headers: Record<string, string> = {}) {
  return new Request("https://thoughtful.example/api/inquiries", {
    method: "POST",
    headers: { "content-type": contentType, origin: "https://thoughtful.example", ...headers },
    body,
  });
}

describe("inquiry production route", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("returns 503 when DATABASE_URL is not configured", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await POST(request(JSON.stringify(payload)));

    expect(response.status).toBe(503);
  });

  it("rejects application/jsonp", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await POST(request(JSON.stringify({ ...payload, website: "spam.example" }), "application/jsonp"));

    expect(response.status).toBe(400);
  });

  it("accepts application/json with charset parameters", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await POST(request(JSON.stringify({ ...payload, website: "spam.example" }), "application/json; charset=utf-8"));

    expect(response.status).toBe(201);
  });

  it("rejects malformed JSON", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await POST(request("{"));

    expect(response.status).toBe(400);
  });

  it("rejects a declared oversized body without reading it", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await POST(request("{}", "application/json", { "content-length": "32769" }));

    expect(response.status).toBe(413);
  });
});
