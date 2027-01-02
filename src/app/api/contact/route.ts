import { NextRequest, NextResponse } from "next/server";
import { submitContactRequest, ContactRequestError, ContactRequestLimitError } from "@/lib/services/contact-service";
import { allowRequest, clientAddress } from "@/lib/rate-limit";
import { withTiming } from "@/lib/with-timing";

// Public, unauthenticated -- the marketing site's "Talk to an Engineer" form
// (src/components/marketing/ContactForm.tsx) posts here from both the
// homepage and /how-it-works. No auth guard on purpose: this is a
// prospective-customer contact form, not an authenticated app route.
export const POST = withTiming("POST", async function POST(request: NextRequest) {
  // This form is open to anyone, so limit how often one address can post and how big a post can be.
  if (!allowRequest(`contact:${clientAddress(request.headers)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Too many messages. Please try again later." }, { status: 429 });
  }
  const raw = await request.text();
  if (raw.length > 20_000) return NextResponse.json({ ok: false, error: "Message is too large." }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    body = null;
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: "The message could not be read." }, { status: 400 });
  }
  // "website" is a hidden field no person sees; a bot that fills it is answered as if it worked and nothing is stored.
  if ((body as { website?: unknown }).website) return NextResponse.json({ ok: true });
  try {
    await submitContactRequest(body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ContactRequestLimitError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 429 });
    }
    if (error instanceof ContactRequestError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    console.error("Contact submit error:", error);
    return NextResponse.json({ ok: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
});
