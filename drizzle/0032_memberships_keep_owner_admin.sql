-- Project PRJX | Change CHG-PRJX-20261231-001 | 31 Dec 2026
-- An organisation must always keep an owner (if it has one) and at least one owner or admin. The web route checks
-- this before writing, but two changes made at the same moment can both pass that check. This runs inside the write:
-- the lock makes changes to one organisation take turns. NOT applied automatically: run it by hand.
create or replace function public.guard_membership_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.role in ('owner', 'admin') and new.role is distinct from old.role then
    perform pg_advisory_xact_lock(hashtext(old.organization_id::text));
    if old.role = 'owner' and not exists (
      select 1 from public.memberships
      where organization_id = old.organization_id and user_id <> old.user_id and role = 'owner'
    ) then
      raise exception 'Every organization must keep at least one owner.' using errcode = 'P0001';
    end if;
    if new.role not in ('owner', 'admin') and not exists (
      select 1 from public.memberships
      where organization_id = old.organization_id and user_id <> old.user_id and role in ('owner', 'admin')
    ) then
      raise exception 'Every organization must keep at least one owner or admin.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.guard_membership_role_change() from public;

drop trigger if exists memberships_keep_owner_admin on public.memberships;
create trigger memberships_keep_owner_admin
  before update of role on public.memberships
  for each row execute function public.guard_membership_role_change();
