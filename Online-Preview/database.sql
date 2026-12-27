begin;
create table public.planners (
 owner uuid primary key references auth.users(id) on delete cascade,
 revision uuid not null,
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=8388608)
);
alter table public.planners enable row level security;
revoke all on public.planners from public, anon, authenticated;
grant select, insert on public.planners to authenticated;
grant update(payload,revision) on public.planners to authenticated;
create policy own_planner on public.planners for all to authenticated
using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
commit;
