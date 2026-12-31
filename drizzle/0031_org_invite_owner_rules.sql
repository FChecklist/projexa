-- Project PRJX | Change CHG-PRJX-20261231-001 | 31 Dec 2026
-- Two invitation rules enforced in the database, not only in the web route:
--   1. only an owner can create or change an owner invitation;
--   2. accepting an invitation when already a member is refused and leaves the invitation unused.
-- Additive: same function name and signature as 0015. NOT applied automatically: run it by hand.

drop policy if exists "org admins can create invites in their organization" on public.org_invites;
create policy "org admins can create invites in their organization"
  on public.org_invites for insert
  with check (
    exists (
      select 1 from public.memberships m
      where m.organization_id = org_invites.organization_id
        and m.user_id = auth.uid()
        and m.role in ('owner', 'admin')
    )
    and (
      role <> 'owner'
      or exists (
        select 1 from public.memberships o
        where o.organization_id = org_invites.organization_id
          and o.user_id = auth.uid()
          and o.role = 'owner'
      )
    )
  );

drop policy if exists "org admins can revoke their organization's invites" on public.org_invites;
create policy "org admins can revoke their organization's invites"
  on public.org_invites for update
  using (
    exists (
      select 1 from public.memberships m
      where m.organization_id = org_invites.organization_id
        and m.user_id = auth.uid()
        and m.role in ('owner', 'admin')
    )
  )
  with check (
    exists (
      select 1 from public.memberships m
      where m.organization_id = org_invites.organization_id
        and m.user_id = auth.uid()
        and m.role in ('owner', 'admin')
    )
    and (
      role <> 'owner'
      or exists (
        select 1 from public.memberships o
        where o.organization_id = org_invites.organization_id
          and o.user_id = auth.uid()
          and o.role = 'owner'
      )
    )
  );

create or replace function public.accept_org_invite(p_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite public.org_invites;
  v_uid uuid := auth.uid();
  v_email text;
begin
  if v_uid is null then
    raise exception 'You must be signed in to accept an invitation.' using errcode = '28000';
  end if;

  select * into v_invite from public.org_invites where token = p_token;
  if not found then
    raise exception 'This invitation link is not valid.' using errcode = 'P0002';
  end if;
  if v_invite.revoked_at is not null then
    raise exception 'This invitation has been revoked.' using errcode = 'P0001';
  end if;
  if v_invite.accepted_at is not null then
    raise exception 'This invitation has already been used.' using errcode = 'P0001';
  end if;
  if v_invite.expires_at < now() then
    raise exception 'This invitation has expired. Ask an administrator for a new one.' using errcode = 'P0001';
  end if;

  select email into v_email from public.profiles where id = v_uid;
  if v_email is null or lower(v_email) <> lower(v_invite.email) then
    raise exception 'This invitation was issued to a different email address.' using errcode = 'P0001';
  end if;

  -- An owner invitation counts only if the person who made it is an owner of this organisation.
  if v_invite.role = 'owner' and not exists (
    select 1 from public.memberships m
    where m.organization_id = v_invite.organization_id and m.user_id = v_invite.invited_by and m.role = 'owner'
  ) then
    raise exception 'Only an owner can invite another owner. Ask an owner for a new invitation.' using errcode = 'P0001';
  end if;

  insert into public.memberships (user_id, organization_id, role)
  values (v_uid, v_invite.organization_id, v_invite.role)
  on conflict (user_id, organization_id) do nothing;

  -- Already a member: nothing was granted, so say so and leave the invitation unused.
  if not found then
    raise exception 'You are already a member of this organisation. An administrator can change your role in Settings.' using errcode = 'P0001';
  end if;

  update public.org_invites
     set accepted_at = now(), accepted_by = v_uid
   where id = v_invite.id;

  insert into public.security_audit_log (event, target_user_id, target_email, actor, metadata)
  values (
    'org_invite.accepted', v_uid, v_invite.email, v_uid::text,
    jsonb_build_object('organization_id', v_invite.organization_id, 'role', v_invite.role)
  );

  return v_invite.organization_id;
end;
$$;

