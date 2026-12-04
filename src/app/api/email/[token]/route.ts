import { NextRequest, NextResponse } from "next/server";
import { consumeEmailActionToken, previewEmailActionToken, applyOneClickAction, type OneClickAction } from "@/lib/services/email-token-service";
import { db, securityAuditLog } from "@/lib/db";
import { isWellFormedToken, noindex, tokenError } from "@/lib/token-route";

// PUBLIC, unauthenticated by necessity -- this is what "no sign-in" for a
// routine, reversible, one-click email action means. Safety comes from the
// token itself: single-use (enforced atomically in consumeEmailActionToken),
// membership-scoped, and org-matched by a real DB trigger at issue time (see
// email-token-service.ts's own header) -- not from anything checked here.
//
// SECURITY FIX: GET used to call consumeEmailActionToken (and then
// applyOneClickAction) directly, so an email scanner or corporate security
// gateway prefetching the link -- Gmail, Outlook, and most corporate
// gateways do this -- could silently burn the one-click token and apply the
// action (e.g. mark a to-do done) before a human ever opened the email.
// Same class of bug as compliance-tracker's DPDP task-link route
// (fix/dpdp-task-link-get-confirmation). GET now only renders a
// confirmation page via the read-only previewEmailActionToken; only a real
// POST (the confirmation button's form submit) consumes the token and
// applies the action.
const INVALID_MESSAGES: Record<"not_found" | "already_used" | "expired", string> = {
  not_found: "This link doesn't match anything we know about — it may have been copied incorrectly.",
  already_used: "This link has already been used. If you clicked it before, that action already went through — nothing more to do here.",
  expired: "This link has expired. Ask for a fresh one if you still need to act on it.",
};

const ACTION_LABELS: Record<OneClickAction, string> = {
  mark_done: "mark this to-do as done",
  reassign_ping: "ping the team about reassigning this to-do",
  note_ack: "acknowledge this note",
};

function page(title: string, body: string, status: number): NextResponse {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>body{font-family:Inter,Arial,sans-serif;background:#FFFDF9;margin:0;padding:48px 20px;color:#1C2B3A}
.card{max-width:420px;margin:0 auto;background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:28px;text-align:center}
h1{font-size:18px;margin:0 0 10px}p{font-size:14px;color:#4B5568;line-height:1.5;margin:0}
button{display:inline-block;padding:10px 24px;background:#1C2B3A;color:#fff;border:none;border-radius:8px;font-weight:600;font-size:15px;cursor:pointer}</style></head>
<body><div class="card"><h1>${title}</h1><p>${body}</p></div></body></html>`;
  return noindex(new NextResponse(html, { status, headers: { "content-type": "text/html; charset=utf-8" } }));
}

function confirmPage(action: OneClickAction): NextResponse {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Confirm</title>
<style>body{font-family:Inter,Arial,sans-serif;background:#FFFDF9;margin:0;padding:48px 20px;color:#1C2B3A}
.card{max-width:420px;margin:0 auto;background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:28px;text-align:center}
h1{font-size:18px;margin:0 0 10px}p{font-size:14px;color:#4B5568;line-height:1.5;margin:0 0 20px}
button{display:inline-block;padding:10px 24px;background:#1C2B3A;color:#fff;border:none;border-radius:8px;font-weight:600;font-size:15px;cursor:pointer}</style></head>
<body><div class="card"><h1>Confirm</h1><p>You're about to <strong>${ACTION_LABELS[action]}</strong>. This link cannot be used again after you confirm.</p>
<form method="POST"><button type="submit">Confirm</button></form></div></body></html>`;
  return noindex(new NextResponse(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } }));
}

// 404 for a link that is not (or no longer) good -- unknown, already used, expired; it used to be 410 with an HTML page only. A person opening
// the link in a browser (Accept: text/html) still sees the page; anything else (a scanner, a script, curl) gets a short JSON error.
function invalidResponse(request: NextRequest, reason: "not_found" | "already_used" | "expired"): NextResponse {
  const message = INVALID_MESSAGES[reason] ?? "This link can't be used.";
  if ((request.headers.get("accept") ?? "").includes("text/html")) return page("This link isn't valid", message, 404);
  return tokenError(404, message);
}

// The cause of the old 500s: nothing here caught a failure. A database error on the lookup, or on the audit-log insert that follows a
// refused token, escaped the handler and became a bare 500 -- and the audit insert ran on exactly the bad-token path, so a refused token
// could itself turn into a 500. Now: a token that is not even the right shape is answered 400 before any database call, a lookup failure is
// a 503 (the link may be fine; try again), and the audit write is best-effort.
const MALFORMED = "This link is not formed correctly. It may have been cut short when it was copied.";

export async function GET(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isWellFormedToken(token)) return tokenError(400, MALFORMED);

  let preview;
  try {
    preview = await previewEmailActionToken(token);
  } catch (err) {
    console.error("[email-token] preview failed:", err instanceof Error ? err.message : "unknown error");
    return tokenError(503, "We could not check this link just now. Please try again in a moment.");
  }
  if (!preview.ok) return invalidResponse(request, preview.reason);

  return confirmPage(preview.action);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isWellFormedToken(token)) return tokenError(400, MALFORMED);

  let result;
  try {
    result = await consumeEmailActionToken(token);
  } catch (err) {
    console.error("[email-token] consume failed:", err instanceof Error ? err.message : "unknown error");
    return tokenError(503, "We could not check this link just now. Please try again in a moment.");
  }

  if (!result.ok) {
    await audit("email_action_token_refused", { reason: result.reason });
    return invalidResponse(request, result.reason);
  }

  try {
    await applyOneClickAction(result.todoId, result.action);
  } catch (err) {
    console.error("[email-token] apply failed:", err instanceof Error ? err.message : "unknown error");
    return tokenError(503, "We could not finish that action just now. Please try again in a moment.");
  }
  await audit("email_action_token_applied", { todoId: result.todoId, action: result.action });

  return page("Done", "Thanks — that's recorded. You can close this page.", 200);
}

async function audit(event: string, metadata: Record<string, unknown>) {
  try {
    await db.insert(securityAuditLog).values({ event, actor: "public_link", metadata });
  } catch (err) {
    console.error("[email-token] audit write failed:", err instanceof Error ? err.message : "unknown error");
  }
}
