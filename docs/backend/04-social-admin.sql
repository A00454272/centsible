-- Run once after 03-learning-gamification.sql. No existing records are deleted.
begin;
create schema centsible_social_private;
revoke all on schema centsible_social_private from public, anon, authenticated;
grant usage on schema centsible_social_private to authenticated;

create table centsible_social_private.connections (
  user_a uuid not null references public.profiles(user_id) on delete cascade,
  user_b uuid not null references public.profiles(user_id) on delete cascade,
  requester uuid not null references public.profiles(user_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  primary key(user_a,user_b), check(user_a < user_b),
  check(requester in (user_a,user_b))
);
create index connections_user_b_idx on centsible_social_private.connections(user_b);
create table centsible_social_private.hidden_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table centsible_social_private.connections enable row level security;
alter table centsible_social_private.hidden_users enable row level security;
revoke all on all tables in schema centsible_social_private from public, anon, authenticated;

-- Public wrappers are security invoker; privileged implementation stays unexposed.
create function centsible_social_private.social_list(p_query text, p_mode text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid(); result jsonb;
begin
  if uid is null or not exists(select 1 from public.user_goals where user_id=uid) then raise exception 'Complete onboarding'; end if;
  if p_mode is null or p_mode not in ('connections','discover') or p_query is null or char_length(p_query)>24 then raise exception 'Invalid search'; end if;
  select coalesce(jsonb_agg(to_jsonb(x) order by x.username),'[]'::jsonb) into result from (
    select p.user_id, p.username,
      case when c.status='accepted' then 'friend' when c.requester=uid then 'outgoing' when c.status='pending' then 'incoming' else 'none' end as relation,
      case when c.status='accepted' then (select count(*) from public.lesson_results r where r.user_id=p.user_id and r.completed_at is not null) end as lessons,
      case when c.status='accepted' then (select coalesce(sum(r.cents),0) from public.reward_transactions r where r.user_id=p.user_id) end as cents,
      case when c.status='accepted' then (select count(*) from (select l.level_no from public.learning_lessons l left join public.lesson_results r on r.lesson_id=l.id and r.user_id=p.user_id group by l.level_no having count(*)=count(r.completed_at)) d) end as levels,
      case when c.status='accepted' then (select count(*) from (select day, row_number() over(order by day desc)::integer rn, max(day) over() last_day from public.daily_activity where user_id=p.user_id) a where a.day+a.rn-1=a.last_day and a.last_day >= (now() at time zone 'UTC')::date-1) end as streak
    from public.profiles p
    join public.user_goals g on g.user_id=p.user_id
    left join centsible_social_private.connections c on c.user_a=least(uid,p.user_id) and c.user_b=greatest(uid,p.user_id)
    where p.user_id<>uid and (
      (p_mode='connections' and c.status is not null) or
      (p_mode='discover' and c.status is null and not exists(select 1 from centsible_social_private.hidden_users h where h.user_id in(uid,p.user_id)) and (p_query='' or strpos(lower(p.username),lower(p_query))>0))
    ) order by p.username limit case when p_mode='discover' then 20 else 200 end
  ) x;
  return result;
end; $$;

create function centsible_social_private.friend_action(p_target uuid,p_action text) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); a uuid; b uuid; c centsible_social_private.connections%rowtype;
begin
  if uid is null or not exists(select 1 from public.user_goals where user_id=uid) then raise exception 'Complete onboarding'; end if;
  if p_target is null or p_target=uid or p_action is null or p_action not in ('request','accept','reject','cancel','remove') then raise exception 'Invalid request'; end if;
  a:=least(uid,p_target); b:=greatest(uid,p_target);
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('friend:'||a::text||':'||b::text,0));
  select * into c from centsible_social_private.connections where user_a=a and user_b=b;
  if p_action='request' then
    if not exists(select 1 from public.profiles p join public.user_goals g on g.user_id=p.user_id where p.user_id=p_target) or exists(select 1 from centsible_social_private.hidden_users where user_id in(uid,p_target)) then raise exception 'Learner unavailable'; end if;
    if c.status is not null then return; end if;
    if (select count(*) from centsible_social_private.connections where requester=uid and status='pending')>=30 then raise exception 'Pending request limit reached'; end if;
    insert into centsible_social_private.connections(user_a,user_b,requester) values(a,b,uid);
  elsif p_action='accept' and c.status='pending' and c.requester=p_target then
    if exists(select 1 from centsible_social_private.hidden_users where user_id in(uid,p_target)) then raise exception 'Learner unavailable'; end if;
    update centsible_social_private.connections set status='accepted' where user_a=a and user_b=b;
  elsif (p_action='reject' and c.status='pending' and c.requester=p_target) or (p_action='cancel' and c.status='pending' and c.requester=uid) or (p_action='remove' and c.status='accepted') then
    delete from centsible_social_private.connections where user_a=a and user_b=b;
  else raise exception 'Action unavailable'; end if;
end; $$;

create function centsible_social_private.assert_admin() returns void
language plpgsql stable security invoker set search_path='' as $$
begin
  if auth.uid() is null or not exists(select 1 from public.user_roles where user_id=auth.uid() and role='admin') then raise exception 'Administrator required' using errcode='42501'; end if;
end; $$;

-- New daily questions enter the rotation tomorrow, not during today's challenge.
alter table public.daily_questions add column available_from date not null default date '2026-01-01';
alter table public.daily_questions alter column available_from set default ((now() at time zone 'UTC')::date+1);
create or replace function public.current_daily_check() returns jsonb
language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('id',q.id,'question',q.question,'options',q.options,'day',(now() at time zone 'UTC')::date)
  from public.daily_questions q where q.available_from<=(now() at time zone 'UTC')::date order by q.id
  offset (select mod(greatest(0,(now() at time zone 'UTC')::date-date '2026-01-01'),greatest(count(*)::integer,1)) from public.daily_questions where available_from<=(now() at time zone 'UTC')::date)
  limit 1;
$$;

create function centsible_social_private.admin_snapshot() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  perform centsible_social_private.assert_admin();
  return jsonb_build_object(
    'users',(select count(*) from auth.users),
    'completed',(select count(*) from public.lesson_results where completed_at is not null),
    'daily_attempts',(select count(*) from public.daily_results),
    'cents',(select coalesce(sum(cents),0) from public.reward_transactions),
    'learners', (select coalesce(jsonb_agg(to_jsonb(x) order by x.username),'[]'::jsonb) from (select p.user_id,p.username,p.created_at,coalesce(r.role,'learner') role,(h.user_id is not null) hidden from public.profiles p left join public.user_roles r on r.user_id=p.user_id left join centsible_social_private.hidden_users h on h.user_id=p.user_id order by p.username limit 200) x),
    'lessons',(select coalesce(jsonb_agg(to_jsonb(x) order by x.id),'[]'::jsonb) from (select l.*,k.correct_choice,k.explanation from public.learning_lessons l join centsible_learning_private.lesson_keys k on k.lesson_id=l.id) x),
    'questions',(select coalesce(jsonb_agg(to_jsonb(x) order by x.id),'[]'::jsonb) from (select q.*,k.correct_choice,k.explanation,(q.available_from>(now() at time zone 'UTC')::date) editable from public.daily_questions q join centsible_learning_private.daily_keys k on k.question_id=q.id) x)
  );
end; $$;

create function centsible_social_private.admin_visibility(p_target uuid,p_hidden boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
  perform centsible_social_private.assert_admin();
  if p_target is null or p_target=auth.uid() or p_hidden is null or not exists(select 1 from public.profiles where user_id=p_target) then raise exception 'Invalid learner'; end if;
  if p_hidden then insert into centsible_social_private.hidden_users values(p_target) on conflict do nothing;
  else delete from centsible_social_private.hidden_users where user_id=p_target; end if;
end; $$;

-- Existing assessments remain immutable to protect historical grades and in-flight quizzes.
-- Existing lesson title/body can be edited. New lessons append to level 5 (ID-ordered progression).
create function centsible_social_private.admin_save_content(p_kind text,p_id integer,p_title text,p_body text,p_question text,p_options text[],p_correct integer,p_explanation text) returns integer
language plpgsql security definer set search_path='' as $$
declare new_id integer; utc_day date := (now() at time zone 'UTC')::date;
begin
  perform centsible_social_private.assert_admin();
  if p_kind is null or p_kind not in ('lesson','daily') or p_id is null or p_id<0 then raise exception 'Invalid content'; end if;
  if p_kind='lesson' and (p_title is null or char_length(trim(p_title)) not between 1 and 120 or p_body is null or char_length(trim(p_body)) not between 1 and 6000) then raise exception 'Invalid lesson text'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('centsible-admin-content',0));
  if p_kind='lesson' and p_id>0 then
    update public.learning_lessons set title=trim(p_title),body=trim(p_body) where id=p_id;
    if not found then raise exception 'Unknown lesson'; end if;
    return p_id;
  end if;
  if p_question is null or char_length(trim(p_question)) not between 1 and 500 or p_options is null or cardinality(p_options)<>4 or array_ndims(p_options)<>1 or array_lower(p_options,1)<>1 or exists(select 1 from unnest(p_options) o where o is null or char_length(trim(o)) not between 1 and 250) or (select count(distinct lower(trim(o))) from unnest(p_options) o)<>4 or p_correct is null or p_correct not between 1 and 4 or p_explanation is null or char_length(trim(p_explanation)) not between 1 and 2000 then raise exception 'Invalid quiz'; end if;
  if p_kind='lesson' then
    select coalesce(max(id),0)+1 into new_id from public.learning_lessons;
    insert into public.learning_lessons(id,level_no,title,body,question,options) values(new_id,5,trim(p_title),trim(p_body),trim(p_question),p_options);
    insert into centsible_learning_private.lesson_keys values(new_id,p_correct,trim(p_explanation));
  elsif p_id=0 then
    select coalesce(max(id),0)+1 into new_id from public.daily_questions;
    insert into public.daily_questions(id,question,options,available_from) values(new_id,trim(p_question),p_options,utc_day+1);
    insert into centsible_learning_private.daily_keys values(new_id,p_correct,trim(p_explanation));
  else
    update public.daily_questions set question=trim(p_question),options=p_options where id=p_id and available_from>utc_day;
    if not found then raise exception 'Published question cannot be edited'; end if;
    update centsible_learning_private.daily_keys set correct_choice=p_correct,explanation=trim(p_explanation) where question_id=p_id;
    new_id:=p_id;
  end if;
  return new_id;
end; $$;

revoke all on all functions in schema centsible_social_private from public, anon, authenticated;
create function public.social_list(p_query text,p_mode text) returns jsonb
language sql security invoker set search_path='' as $$ select centsible_social_private.social_list(p_query,p_mode); $$;
revoke all on function public.social_list(text,text) from public, anon, authenticated;
grant execute on function public.social_list(text,text), centsible_social_private.social_list(text,text) to authenticated;
create function public.friend_action(p_target uuid,p_action text) returns void
language sql security invoker set search_path='' as $$ select centsible_social_private.friend_action(p_target,p_action); $$;
revoke all on function public.friend_action(uuid,text) from public, anon, authenticated;
grant execute on function public.friend_action(uuid,text), centsible_social_private.friend_action(uuid,text) to authenticated;
create function public.admin_snapshot() returns jsonb
language sql security invoker set search_path='' as $$ select centsible_social_private.admin_snapshot(); $$;
revoke all on function public.admin_snapshot() from public, anon, authenticated;
grant execute on function public.admin_snapshot(), centsible_social_private.admin_snapshot() to authenticated;
create function public.admin_visibility(p_target uuid,p_hidden boolean) returns void
language sql security invoker set search_path='' as $$ select centsible_social_private.admin_visibility(p_target,p_hidden); $$;
revoke all on function public.admin_visibility(uuid,boolean) from public, anon, authenticated;
grant execute on function public.admin_visibility(uuid,boolean), centsible_social_private.admin_visibility(uuid,boolean) to authenticated;
create function public.admin_save_content(p_kind text,p_id integer,p_title text,p_body text,p_question text,p_options text[],p_correct integer,p_explanation text) returns integer
language sql security invoker set search_path='' as $$ select centsible_social_private.admin_save_content(p_kind,p_id,p_title,p_body,p_question,p_options,p_correct,p_explanation); $$;
revoke all on function public.admin_save_content(text,integer,text,text,text,text[],integer,text) from public, anon, authenticated;
grant execute on function public.admin_save_content(text,integer,text,text,text,text[],integer,text), centsible_social_private.admin_save_content(text,integer,text,text,text,text[],integer,text) to authenticated;
commit;
