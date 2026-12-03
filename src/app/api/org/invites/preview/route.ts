import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withTiming } from "@/lib/with-timing";
import { noindex, tokenError } from "@/lib/token-route";

// Shows an invited person what they are being invited TO before they accept.
// Backed by public.org_invite_preview(), which returns the organisation name,
// the role and the expiry only -- never the token, the email, or anything
// else in the row.
//
// The token is in the query string, so every answer (success or error) carries X-Robots-Tag: noindex, nofollow, and a token the database
// cannot even read (a wrong shape) is a 404 like any other unknown token, not a 500.
export const GET = withTiming("GET", async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token")?.trim();
  if (!token) return tokenError(400, "An invitation token is required.");

  let data: unknown, error: { code?: string } | null;
  try {
    const supabase = await createClient();
    ({ data, error } = await supabase.rpc("org_invite_preview", { p_token: token }));
  } catch {
    return tokenError(503, "We could not check this invitation just now. Please try again in a moment.");
  }
  if (error) {
    // 22P02 = invalid text representation (a token that is not the type the function takes): a bad token, not a server fault.
    if (error.code === "22P02") return tokenError(404, "This invitation link is not valid.");
    return tokenError(503, "We could not check this invitation just now. Please try again in a moment.");
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return tokenError(404, "This invitation link is not valid.");
  return noindex(NextResponse.json({ invite: row }));
});
