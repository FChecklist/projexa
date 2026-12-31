import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireRole, ROLE_GROUPS, ALL_ORG_ROLES, type OrgRole } from "@/lib/supabase/auth-guard";
import { createClient } from "@/lib/supabase/server";
import { updateMemberRole, MemberNotFoundError, LastAdminGuardError } from "@/lib/services/member-role-service";
import { withTiming } from "@/lib/with-timing";

type RouteContext = { params: Promise<{ id: string }> };

// The only in-product way to move a membership off the default 'member'
// role onto pm/site_engineer/client_viewer (or to owner/admin) -- see PR #53
// audit finding: without this, every existing non-owner/admin member gets
// 403'd off all six newly role-gated routes with no recovery path short of
// a manual Supabase edit. Restricted to ROLE_GROUPS.ORG_ADMIN (owner/admin)
// since role assignment is itself a privileged action.
export const PATCH = withTiming("PATCH", async function PATCH(request: NextRequest, { params }: RouteContext) {
  const ctx = await requireAuth();
  if (ctx.response) return ctx.response;
  const roleError = requireRole(ctx, ROLE_GROUPS.ORG_ADMIN);
  if (roleError) return roleError;

  const { id } = await params;
  const body = await request.json().catch(() => null) as { role?: string } | null;
  const role = body?.role;
  if (!role || !ALL_ORG_ROLES.includes(role as OrgRole)) {
    return NextResponse.json({ error: `role must be one of: ${ALL_ORG_ROLES.join(", ")}` }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: target, error: targetError } = await supabase
    .from("memberships")
    .select("role")
    .eq("organization_id", ctx.organizationId!)
    .eq("user_id", id)
    .maybeSingle();
  if (targetError) return NextResponse.json({ error: targetError.message }, { status: 500 });
  if (!target) return NextResponse.json({ error: "Member not found" }, { status: 404 });

  // Only an owner may change an owner or make someone an owner.
  if ((target.role === "owner" || role === "owner") && ctx.role !== "owner") {
    return NextResponse.json({ error: "Only an owner can change an owner's role or make someone an owner." }, { status: 403 });
  }

  // The write goes over the server connection: the database gives signed-in users no right to update memberships.
  // updateMemberRole limits it to this organisation and refuses to remove the last owner or admin.
  try {
    const member = await updateMemberRole(ctx.organizationId!, id, role as OrgRole, { exceptOwner: ctx.role !== "owner" });
    return NextResponse.json({ member });
  } catch (err) {
    if (err instanceof MemberNotFoundError) return NextResponse.json({ error: err.message }, { status: 404 });
    if (err instanceof LastAdminGuardError) return NextResponse.json({ error: err.message }, { status: 409 });
    // P0001 is the database guard (drizzle/0032) refusing to leave the organisation without an owner or admin.
    const e = err as { code?: string; cause?: { code?: string } };
    if (e.code === "P0001" || e.cause?.code === "P0001") {
      return NextResponse.json({ error: "Every organization must keep at least one owner or admin." }, { status: 409 });
    }
    console.error("[org-members] role change failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Could not change this member's role. Please try again." }, { status: 500 });
  }
});
