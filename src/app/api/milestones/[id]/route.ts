import { NextResponse } from "next/server";
import { requireAuth, requireRole, ROLE_GROUPS } from "@/lib/supabase/auth-guard";
import { callVeridian } from "@/lib/veridian-client";
import { veridianErrorResponse } from "@/lib/veridian-response";
import { withTiming } from "@/lib/with-timing";
import { checkMilestonePatchBody } from "@/lib/milestones/milestone-patch-body";

// No DELETE here, same discipline as /api/schedule/tasks/[id]: a milestone
// is never hard-deleted -- status:'cancelled' is the append-only equivalent.
export const PATCH = withTiming("PATCH", async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await requireAuth();
  if (ctx.response) return ctx.response;
  const roleError = requireRole(ctx, ROLE_GROUPS.PM_OR_ABOVE);
  if (roleError) return roleError;
  const { id } = await params;
  // PR #507 audit B: only name, targetDate and status are allowed, each checked; anything else is refused here.
  const parsed = checkMilestonePatchBody(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const body = parsed.body;
  try {
    const data = await callVeridian(`/milestones/${encodeURIComponent(id)}`, { organizationId: ctx.organizationId!, method: "PATCH", body });
    return NextResponse.json(data);
  } catch (err) {
    return veridianErrorResponse(err, "Failed to update milestone");
  }
});
