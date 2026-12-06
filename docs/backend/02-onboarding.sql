begin;
create table public.financial_goals (
  id text primary key,
  title text not null,
  description text not null,
  sort_order integer not null unique
);
insert into public.financial_goals (id,title,description,sort_order) values
 ('budget','Learn to build a monthly budget','Make a plan for your income and expenses.',1),
 ('spending','Cut unnecessary spending & save','Find opportunities to spend less and save more.',2),
 ('emergency','Build a solid emergency fund','Prepare for unexpected expenses.',3),
 ('credit','Understand credit cards & credit scores','Learn to manage credit responsibly.',4),
 ('investing','Learn investing & long-term wealth','Understand the foundations of investing.',5);
create table public.user_goals (
 user_id uuid primary key references auth.users(id) on delete cascade,
 goal_id text not null references public.financial_goals(id),
 selected_at timestamptz not null default now()
);
alter table public.financial_goals enable row level security;
alter table public.user_goals enable row level security;
revoke all on public.financial_goals, public.user_goals from public, anon, authenticated;
grant select on public.financial_goals to authenticated;
grant select, insert, update on public.user_goals to authenticated;
create policy goals_read on public.financial_goals for select to authenticated using (true);
create policy user_goals_read on public.user_goals for select to authenticated using ((select auth.uid()) = user_id);
create policy user_goals_insert on public.user_goals for insert to authenticated with check ((select auth.uid()) = user_id);
create policy user_goals_update on public.user_goals for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
commit;
