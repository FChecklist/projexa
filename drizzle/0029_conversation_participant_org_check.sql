-- Project PRJX | Change CHG-PRJX-20261228-001 | 28 Dec 2026
-- Who may be added to a conversation: the person adding and the person added must both belong to the
-- conversation's organisation, and only someone already in the conversation may add people (except the
-- very first rows of a new conversation).
-- NOT applied automatically: it has to be run on the database by hand, like the other files here.

create or replace function public.can_add_conversation_participant(p_conversation_id uuid, p_new_user uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.conversations c
    join public.memberships caller on caller.organization_id = c.organization_id and caller.user_id = auth.uid()
    join public.memberships added on added.organization_id = c.organization_id and added.user_id = p_new_user
    where c.id = p_conversation_id
      and (
        exists (select 1 from public.conversation_participants p where p.conversation_id = c.id and p.user_id = auth.uid())
        or not exists (select 1 from public.conversation_participants p where p.conversation_id = c.id)
      )
  );
$$;

revoke all on function public.can_add_conversation_participant(uuid, uuid) from public, anon;
grant execute on function public.can_add_conversation_participant(uuid, uuid) to authenticated;

drop policy if exists "participants can add participants to their conversations" on public.conversation_participants;
create policy "participants can add participants to their conversations"
  on public.conversation_participants for insert
  with check (public.can_add_conversation_participant(conversation_id, user_id));
