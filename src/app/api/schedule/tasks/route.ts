import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireRole, ROLE_GROUPS } from "@/lib/supabase/auth-guard";
import { callVeridian } from "@/lib/veridian-client";
import { veridianErrorResponse } from "@/lib/veridian-response";
import { withTiming } from "@/lib/with-timing";
import { checkCompletionPatchBody } from "@/lib/schedule/completion-patch-body";

// Priority 16 Part 2 (PROJEXA-SCHEDULE-NO-CREATE-UI): proxies to the new
// VERIDIAN /api/v1/projexa/schedule route (POST -> createIssue()). Board
// view already covers listing/moving tasks via /api/board; this route
// exists specifically so the new "New Task" dialog has somewhere to POST.
export const GET = withTiming("GET", async function GET(request: NextRequest) {
  const ctx = await requireAuth();
  if (ctx.response) return ctx.response;
  const projectId = request.nextUrl.searchParams.get("projectId");
  if (!projectId) return NextResponse.json({ error: "projectId query param is required" }, { status: 400 });
  try {
    const data = await callVeridian(`/schedule?projectId=${encodeURIComponent(projectId)}`, { organizationId: ctx.organizationId! });
    return NextResponse.json(data);
  } catch (err) {
    return veridianErrorResponse(err, "Failed to load tasks");
  }
});

// R67 D-47: an ACTIVITY, not just a titled issue. startDate / durationDays /
// predecessorId / boqLineItemId are forwarded to createScheduleActivity() on
// the VERIDIAN side, which validates the two ids against the org and derives
// the finish date from the duration. startDate is checked here too so the form
// gets the same refusal without a round trip -- a programme activity with no
// start cannot be drawn on a timeline, cannot have a duration, and cannot be
// compared to a baseline.
const ACTIVITY_FIELDS = ["startDate", "durationDays", "predecessorId", "boqLineItemId"] as const;

export const POST = withTiming("POST", async function POST(request: NextRequest) {
  const ctx = await requireAuth();
  if (ctx.response) return ctx.response;
  // A body that is not a JSON object is the caller's mistake: answer 400, not 500.
  const body = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400 });
  }
  if (!body.projectId || !body.title) {
    return NextResponse.json({ error: "projectId and title are required" }, { status: 400 });
  }
  if (!body.startDate) {
    return NextResponse.json({ error: "startDate is required" }, { status: 400 });
  }
  // The % on create is a whole number from 0 to 100, the same rule as the other % routes (audit Q4).
  const pctCheck = checkCompletionPatchBody(body);
  if (!pctCheck.ok) return NextResponse.json({ error: pctCheck.error }, { status: 400 });
  // S-C2 (owner, 11 Dec): creating a task at a % other than 0 needs PM or above; a field user can still create a task at 0%.
  if ("completionPercentage" in body && body.completionPercentage !== 0) {
    const pmError = requireRole(ctx, ROLE_GROUPS.PM_OR_ABOVE);
    if (pmError) return pmError;
  }
  try {
    const data = await callVeridian("/schedule", { organizationId: ctx.organizationId!, method: "POST", body });
    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    return veridianErrorResponse(err, "Failed to create task");
  }
});
