-- Run once in a new Centsible development project, through SQL Editor.
begin;
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,24}$'),
  created_at timestamptz not null default now()
);
create unique index profiles_username_unique on public.profiles (lower(username));
create table public.private_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null check (char_length(trim(first_name)) between 1 and 80),
  last_name text not null check (char_length(trim(last_name)) between 1 and 80)
);
create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'learner' check (role in ('learner','admin'))
);
alter table public.profiles enable row level security;
alter table public.private_profiles enable row level security;
alter table public.user_roles enable row level security;
revoke all on public.profiles, public.private_profiles, public.user_roles from public, anon, authenticated;
grant select, insert, update on public.profiles, public.private_profiles to authenticated;
grant select on public.user_roles to authenticated;
create policy profiles_read_own on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy profiles_insert_own on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy profiles_update_own on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy private_read_own on public.private_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy private_insert_own on public.private_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy private_update_own on public.private_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy roles_read_own on public.user_roles for select to authenticated using ((select auth.uid()) = user_id);
-- Absent role row means learner. Only a trusted database administrator can assign admin.
-- Atomic profile save, running under the caller's own RLS permissions.
create function public.save_profile(p_username text, p_first_name text, p_last_name text)
returns void language plpgsql security invoker set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Authentication required'; end if;
  insert into public.profiles(user_id, username) values (uid, trim(p_username))
    on conflict (user_id) do update set username = excluded.username;
  insert into public.private_profiles(user_id, first_name, last_name)
    values (uid, trim(p_first_name), trim(p_last_name))
    on conflict (user_id) do update set first_name = excluded.first_name, last_name = excluded.last_name;
end;
$$;
revoke all on function public.save_profile(text,text,text) from public, anon, authenticated;
grant execute on function public.save_profile(text,text,text) to authenticated;
commit;
