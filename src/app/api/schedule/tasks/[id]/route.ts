import { NextResponse } from "next/server";
import { requireAuth, requireRole, ROLE_GROUPS } from "@/lib/supabase/auth-guard";
import { completionChangeNeedsPm } from "@/lib/schedule/schedule-task-patch-body";
import { callVeridian } from "@/lib/veridian-client";
import { veridianErrorResponse } from "@/lib/veridian-response";
import { withTiming } from "@/lib/with-timing";
import { checkSchedulePatchBody } from "@/lib/schedule/schedule-task-patch-body";

// Real-screen conversion (2026-08-30): the Schedule module's Board/Sprints/
// Timesheet all reference a task by id, but PROJEXA never had a single-task
// route -- only list+create (schedule/route.ts) and a statusId-only PATCH
// (board/route.ts, used by drag-and-drop). Proxies to VERIDIAN's new
// /v1/projexa/schedule/[id] (GET via getIssue, PATCH via updateIssue).
export const GET = withTiming("GET", async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await requireAuth();
  if (ctx.response) return ctx.response;
  const { id } = await params;
  try {
    const data = await callVeridian(`/schedule/${encodeURIComponent(id)}`, { organizationId: ctx.organizationId! });
    return NextResponse.json(data);
  } catch (err) {
    return veridianErrorResponse(err, "Failed to load task");
  }
});

export const PATCH = withTiming("PATCH", async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await requireAuth();
  if (ctx.response) return ctx.response;
  // PR #507 audit B: the schedule write tier is FIELD (the default for this path). Make it explicit: client_viewer and legacy member are refused.
  const roleError = requireRole(ctx, ROLE_GROUPS.FIELD);
  if (roleError) return roleError;
  const { id } = await params;
  // PR #507 audit B round 2: only the fields the schedule screens send, each checked (see schedule-task-patch-body.ts).
  const parsed = checkSchedulePatchBody(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const body = parsed.body;
  // S-C2 (owner option B): a percentage change needs PM or above, the same tier as the completion route. Other fields stay FIELD.
  if (completionChangeNeedsPm(body)) {
    const pmError = requireRole(ctx, ROLE_GROUPS.PM_OR_ABOVE);
    if (pmError) return pmError;
  }
  try {
    const data = await callVeridian(`/schedule/${encodeURIComponent(id)}`, { organizationId: ctx.organizationId!, method: "PATCH", body });
    return NextResponse.json(data);
  } catch (err) {
    return veridianErrorResponse(err, "Failed to update task");
  }
});
