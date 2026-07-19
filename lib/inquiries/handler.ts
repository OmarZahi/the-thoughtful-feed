import type { InquiryRepository } from "./repository";
import type { InquiryInput, NotificationResult, StoredInquiry } from "./types";
import { validateInquiry } from "./validation";

type Dependencies = {
  repository: InquiryRepository | (() => InquiryRepository);
  notify: (record: StoredInquiry, signal: AbortSignal) => Promise<NotificationResult>;
  now?: () => number;
  isOriginAllowed?: (request: Request) => boolean;
  maxBytes?: number;
  notificationTimeoutMs?: number;
};

const success = { message: "Your inquiry is safely received. We’ll be in touch." };

async function notifyWithTimeout(
  notify: Dependencies["notify"],
  record: StoredInquiry,
  timeoutMs: number,
): Promise<NotificationResult> {
  const controller = new AbortController();
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const timedNotification = new Promise<never>((_resolve, reject) => {
    timeout = setTimeout(() => {
      controller.abort();
      reject(new Error("Inquiry notification timed out."));
    }, timeoutMs);
  });

  try {
    return await Promise.race([notify(record, controller.signal), timedNotification]);
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
  }
}

async function readBody(request: Request, maxBytes: number): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return body + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        try { await reader.cancel(); } catch { /* The request is already being rejected. */ }
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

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
  notificationTimeoutMs = 5_000,
}: Dependencies) {
  return async function handle(request: Request) {
    if (!isOriginAllowed(request)) {
      return Response.json({ formError: "This inquiry could not be verified." }, { status: 403 });
    }
    const contentType = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
    if (contentType !== "application/json") {
      return Response.json({ formError: "Submit a valid inquiry." }, { status: 400 });
    }
    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return Response.json({ formError: "This inquiry is too large to submit." }, { status: 413 });
    }

    const body = await readBody(request, maxBytes);
    if (body === null) {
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

    let activeRepository: InquiryRepository;
    let stored: StoredInquiry | null;
    try {
      activeRepository = typeof repository === "function" ? repository() : repository;
      stored = await activeRepository.createIfAllowed(result.value, new Date(currentTime - 60 * 60 * 1_000));
    } catch {
      return Response.json({ formError: "We could not safely save your inquiry. Your answers are still here; please try again." }, { status: 503 });
    }
    if (!stored) {
      return Response.json({ formError: "We received several recent inquiries from this address. Please try again later." }, { status: 429 });
    }

    try {
      const status = await notifyWithTimeout(notify, stored, notificationTimeoutMs);
      try { await activeRepository.setNotificationStatus(stored.id, status); } catch { /* The stored inquiry remains authoritative. */ }
    } catch {
      try { await activeRepository.setNotificationStatus(stored.id, "failed"); } catch { /* The stored inquiry remains authoritative. */ }
    }

    return Response.json({ reference: stored.id, ...success }, { status: 201 });
  };
}
