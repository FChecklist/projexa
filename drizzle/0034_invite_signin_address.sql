-- Project PRJX | Change CHG-PRJX-20261231-003 | 31 Dec 2026
-- Invitation acceptance is checked against the address the person signs in with, and a signed-in person may change
-- only their display name on their profile. Safe to run before or after the other pending migrations.
-- NOT applied automatically: run it by hand, in one transaction.
CREATE OR REPLACE FUNCTION public.guard_invite_acceptance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.accepted_at IS NOT NULL AND OLD.accepted_at IS NULL AND NOT EXISTS (
    SELECT 1 FROM auth.users u WHERE u.id = NEW.accepted_by AND lower(u.email) = lower(NEW.email)
  ) THEN
    -- Raising here also undoes the membership that the same acceptance just added.
    RAISE EXCEPTION 'This invitation was issued to a different email address.' USING errcode = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_invite_acceptance() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS org_invites_guard_acceptance ON public.org_invites;
CREATE TRIGGER org_invites_guard_acceptance
  BEFORE UPDATE OF accepted_at ON public.org_invites
  FOR EACH ROW EXECUTE FUNCTION public.guard_invite_acceptance();

REVOKE UPDATE ON public.profiles FROM anon, authenticated;
GRANT UPDATE (display_name) ON public.profiles TO authenticated;
