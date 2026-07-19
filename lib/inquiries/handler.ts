import type { InquiryRepository } from "./repository";
import type { InquiryInput, NotificationResult, StoredInquiry } from "./types";
import { validateInquiry } from "./validation";

type Dependencies = {
  repository: InquiryRepository;
  notify: (record: StoredInquiry) => Promise<NotificationResult>;
  now?: () => number;
  isOriginAllowed?: (request: Request) => boolean;
  maxBytes?: number;
};

const success = { message: "Your inquiry is safely received. We’ll be in touch." };

export function sameOrigin(request: Request) {
  if (process.env.NODE_ENV !== "production") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set([new URL(request.url).origin]);
  if (process.env.SITE_URL) {
    try { allowed.add(new URL(process.env.SITE_URL).origin); } catch { /* A malformed optional canonical URL grants no access. */ }
  }
  return allowed.has(origin);
}

export function createInquiryHandler({
  repository,
  notify,
  now = Date.now,
  isOriginAllowed = sameOrigin,
  maxBytes = 32_768,
}: Dependencies) {
  return async function handle(request: Request) {
    if (!isOriginAllowed(request)) {
      return Response.json({ formError: "This inquiry could not be verified." }, { status: 403 });
    }
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return Response.json({ formError: "Submit a valid inquiry." }, { status: 400 });
    }
    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return Response.json({ formError: "This inquiry is too large to submit." }, { status: 413 });
    }

    const body = await request.text();
    if (new TextEncoder().encode(body).byteLength > maxBytes) {
      return Response.json({ formError: "This inquiry is too large to submit." }, { status: 413 });
    }

    let input: InquiryInput;
    try {
      const parsed: unknown = JSON.parse(body);
      input = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as InquiryInput : {};
    } catch {
      return Response.json({ formError: "Submit a valid inquiry." }, { status: 400 });
    }

    if (typeof input.website === "string" && input.website.trim()) {
      return Response.json({ reference: null, ...success }, { status: 201 });
    }

    const currentTime = now();
    const result = validateInquiry(input, currentTime);
    if (!result.ok) return Response.json({ fieldErrors: result.fieldErrors }, { status: 400 });

    let recent: number;
    try {
      recent = await repository.countRecentByEmail(result.value.email, new Date(currentTime - 60 * 60 * 1_000));
    } catch {
      return Response.json({ formError: "We could not safely check recent inquiries. Your answers are still here; please try again." }, { status: 503 });
    }
    if (recent >= 3) {
      return Response.json({ formError: "We received several recent inquiries from this address. Please try again later." }, { status: 429 });
    }

    let stored: StoredInquiry;
    try {
      stored = await repository.create(result.value);
    } catch {
      return Response.json({ formError: "We could not safely save your inquiry. Your answers are still here; please try again." }, { status: 503 });
    }

    try {
      const status = await notify(stored);
      try { await repository.setNotificationStatus(stored.id, status); } catch { /* The stored inquiry remains authoritative. */ }
    } catch {
      try { await repository.setNotificationStatus(stored.id, "failed"); } catch { /* The stored inquiry remains authoritative. */ }
    }

    return Response.json({ reference: stored.id, ...success }, { status: 201 });
  };
}
