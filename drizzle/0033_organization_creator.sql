-- Project PRJX | Change CHG-PRJX-20261231-002 | 31 Dec 2026
-- Records who created each organisation, so that only that person can see it and become its first owner while it
-- has no members. Organisations that exist already have no recorded creator. Sign-up and first sign-in are unchanged:
-- the column is filled by the database. Invitations are unaffected. NOT applied automatically: run it by hand.
ALTER TABLE public.organizations ADD COLUMN IF NOT EXISTS created_by uuid;
ALTER TABLE public.organizations ALTER COLUMN created_by SET DEFAULT auth.uid();

-- Asked through a function that skips row security: a direct look at organizations from the memberships rule would
-- loop, because the organizations rule looks at memberships, and every insert (sign-up included) would fail.
CREATE OR REPLACE FUNCTION public.organization_created_by_caller(p_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.organizations WHERE id = p_org_id AND created_by = auth.uid());
$$;
REVOKE ALL ON FUNCTION public.organization_created_by_caller(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.organization_created_by_caller(uuid) TO authenticated;

ALTER POLICY "authenticated users can create an organization" ON public.organizations
  WITH CHECK (created_by = (select auth.uid()));

ALTER POLICY "members can view their organization, or a brand new memberless " ON public.organizations
  USING (
    id IN (SELECT memberships.organization_id FROM public.memberships WHERE memberships.user_id = (select auth.uid()))
    OR (created_by = (select auth.uid()) AND NOT public.organization_has_any_member(id))
  );

ALTER POLICY "users can claim owner on a brand new org, or admins can add mem" ON public.memberships
  WITH CHECK (
    user_id = (select auth.uid())
    AND (
      (
        NOT public.organization_has_any_member(organization_id)
        AND public.organization_created_by_caller(organization_id)
      )
      OR organization_id IN (SELECT public.user_admin_organization_ids((select auth.uid())))
    )
  );
