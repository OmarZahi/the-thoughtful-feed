import { createInquiryHandler } from "../../../lib/inquiries/handler";
import { notifyInquiry } from "../../../lib/inquiries/notify";
import { createNeonInquiryRepository } from "../../../lib/inquiries/repository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return createInquiryHandler({
    repository: createNeonInquiryRepository(),
    notify: notifyInquiry,
  })(request);
}
