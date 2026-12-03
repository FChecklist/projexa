import { Resend } from "resend";
import { withMark139Html, withMark139Text } from "@/lib/mark139";

// WO-PROJEXA-AI-LINK-001 Part 2: email as the interface. Domain split, per
// the work order -- the bare projexa-ai.com stays for human mail; sending
// goes out from a dedicated subdomain so it never shares SPF/DKIM/DMARC
// reputation with anything else on the apex domain.
//
// NEITHER send.projexa-ai.com NOR reply.projexa-ai.com is configured in DNS
// yet -- that is a real domain-registrar action outside this session's tool
// reach (and, separately, exactly the kind of live/production change that
// needs the domain owner's own hand, the same posture this repo already
// takes on Vercel deploys). FROM_DOMAIN is an env var for that reason: the
// code is ready the moment the subdomain exists and Resend is configured
// against it, without another code change.
//
// AUDIT-100 B55 (2026-10-06): the default sender is now the one Resend has VERIFIED for this account (send.veridian-aios.com -- the same
// sender PROJEXA's Supabase Auth mail uses since A24, 2026-10-05). send.projexa-ai.com was never set up, so a default on it could only fail.
// EMAIL_FROM / EMAIL_FROM_DOMAIN still override it.
const FROM_DOMAIN = process.env.EMAIL_FROM_DOMAIN ?? "send.veridian-aios.com";
export const FROM = process.env.EMAIL_FROM ?? `PROJEXA <noreply@${FROM_DOMAIN}>`;
export const REPLY_DOMAIN = process.env.EMAIL_REPLY_DOMAIN ?? "reply.projexa-ai.com";

let resend: Resend | null = null;

function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY);
  return resend;
}

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  /** Plain-text part. Optional; Resend derives one from the HTML when it is absent. */
  text?: string;
  replyTo?: string;
}

/** Same graceful-no-op-without-a-key posture as compliance-tracker's src/lib/email.ts -- local dev and a cold-started environment never crash on a missing key, they just don't send. */
export async function sendEmail(payload: EmailPayload): Promise<{ sent: boolean; id?: string }> {
  const client = getResend();
  if (!client) {
    console.warn("[email] RESEND_API_KEY not set -- email skipped:", payload.subject);
    return { sent: false };
  }
  const { data, error } = await client.emails.send({
    from: FROM,
    to: payload.to,
    subject: payload.subject,
    // Owner ruling, 2 Dec 2026: the 139 mark closes every e-mail the app sends, in both the HTML and the plain-text part.
    html: withMark139Html(payload.html),
    ...(payload.text ? { text: withMark139Text(payload.text) } : {}),
    ...(payload.replyTo ? { replyTo: payload.replyTo } : {}),
  });
  if (error) {
    console.error("[email] send error:", error);
    return { sent: false };
  }
  return { sent: true, ...(data?.id ? { id: data.id } : {}) };
}

export function emailTemplate(title: string, bodyHtml: string, actions: Array<{ label: string; url: string }> = []): string {
  const actionButtons = actions
    .map(
      (a, i) =>
        `<a href="${a.url}" style="display:inline-block;margin:${i === 0 ? "20px" : "0"} 8px 0 0;padding:11px 22px;background:${
          i === 0 ? "#F5820A" : "#FFFFFF"
        };color:${i === 0 ? "#1C2B3A" : "#1C2B3A"};border:1px solid #E2E8F0;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">${a.label}</a>`
    )
    .join("");
  return `
<!DOCTYPE html><html><body style="font-family:Inter,Arial,sans-serif;background:#FFFDF9;margin:0;padding:32px 16px;">
<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;border:1px solid #E2E8F0;overflow:hidden;">
  <div style="background:#1C2B3A;padding:20px 24px;">
    <span style="color:#F5820A;font-size:17px;font-weight:700;">PROJEXA</span>
  </div>
  <div style="padding:24px;">
    <h2 style="color:#1C2B3A;margin:0 0 12px;font-size:18px;">${title}</h2>
    <div style="color:#4B5568;font-size:14px;line-height:1.6;">${bodyHtml}</div>
    <div>${actionButtons}</div>
  </div>
  <div style="background:#F8FAFC;padding:14px 24px;border-top:1px solid #E2E8F0;">
    <p style="color:#8B94A3;font-size:11px;margin:0;">PROJEXA — One link, one tap, any phone.</p>
  </div>
</div>
</body></html>`;
}
