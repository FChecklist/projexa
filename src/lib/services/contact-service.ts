// Marketing site "Talk to an Engineer" lead capture -- same precedent as
// compliance-tracker's own contact-service.ts: these rows belong to an
// anonymous public visitor, not a tenant, so this uses the raw `db` client
// with no organizationId/RLS scoping (see drizzle/0010, schema.ts's
// contactRequests). No email-sending step -- this repo has no email/Resend
// infra, so a stored, queryable lead is the honest scope.
import { createId } from "@paralleldrive/cuid2";
import { and, count, eq, gt } from "drizzle-orm";
import { db, contactRequests } from "@/lib/db";

export type ContactRequestPayload = {
  name?: string;
  email?: string;
  company?: string;
  phone?: string;
  message?: string;
  sourcePage?: string;
};

export class ContactRequestError extends Error {}
export class ContactRequestLimitError extends Error {}

// Stored in the database, so this cap holds across all server instances.
const MAX_PER_EMAIL_PER_HOUR = 3;

function sanitize(p: ContactRequestPayload) {
  return {
    name: p.name?.trim().slice(0, 200) || "",
    email: p.email?.trim().slice(0, 200) || "",
    company: p.company?.trim().slice(0, 200) || null,
    phone: p.phone?.trim().slice(0, 40) || null,
    message: p.message?.trim().slice(0, 4000) || null,
    sourcePage: p.sourcePage?.trim().slice(0, 100) || null,
  };
}

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function submitContactRequest(payload: ContactRequestPayload): Promise<void> {
  const clean = sanitize(payload);
  if (!clean.name || !clean.email) {
    throw new ContactRequestError("Name and email are required.");
  }
  if (!EMAIL_PATTERN.test(clean.email)) {
    throw new ContactRequestError("Enter a valid email address.");
  }
  // Mobile is optional (this form is shared by the homepage and
  // /how-it-works, neither of which required it before S12.A.A4 added the
  // field) -- but a value that's clearly not a phone number is rejected
  // rather than stored, same as the email check above.
  if (clean.phone && clean.phone.replace(/\D/g, "").length < 7) {
    throw new ContactRequestError("Enter a valid mobile number, or leave it blank.");
  }

  const [recent] = await db
    .select({ n: count() })
    .from(contactRequests)
    .where(and(eq(contactRequests.email, clean.email), gt(contactRequests.createdAt, new Date(Date.now() - 60 * 60 * 1000))));
  if ((recent?.n ?? 0) >= MAX_PER_EMAIL_PER_HOUR) {
    throw new ContactRequestLimitError("We already have your message. Please try again later.");
  }

  await db.insert(contactRequests).values({
    id: createId(),
    name: clean.name,
    email: clean.email,
    company: clean.company,
    phone: clean.phone,
    message: clean.message,
    sourcePage: clean.sourcePage,
  });
}
