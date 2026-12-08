-- Run once after 07-username-login.sql. Additive; safe to rerun.
-- Existing users' goals remain private by default.
begin;
alter table public.user_goals add column if not exists share_goal boolean not null default false;
-- Changing the goal clears sharing atomically, including direct owner updates.
create or replace function centsible_social_private.reset_goal_sharing()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  if new.goal_id is distinct from old.goal_id then new.share_goal := false; end if;
  return new;
end; $$;
revoke all on function centsible_social_private.reset_goal_sharing() from public, anon, authenticated;
drop trigger if exists reset_goal_sharing_on_change on public.user_goals;
create trigger reset_goal_sharing_on_change before update of goal_id on public.user_goals
for each row execute function centsible_social_private.reset_goal_sharing();

create or replace function centsible_social_private.social_list(p_query text, p_mode text) returns jsonb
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
      case when c.status='accepted' then (select count(*) from (select day, row_number() over(order by day desc)::integer rn, max(day) over() last_day from public.daily_activity where user_id=p.user_id) a where a.day+a.rn-1=a.last_day and a.last_day >= (now() at time zone 'UTC')::date-1) end as streak,
      case when c.status='accepted' and g.share_goal then (select f.title from public.financial_goals f where f.id=g.goal_id) end as shared_goal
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

create or replace function centsible_social_private.friend_action(p_target uuid,p_action text) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); a uuid; b uuid; c centsible_social_private.connections%rowtype;
begin
  if uid is null or not exists(select 1 from public.user_goals where user_id=uid) then raise exception 'Complete onboarding'; end if;
  if p_target is null or p_target=uid or p_action is null or p_action not in ('request','accept','reject','cancel','remove') then raise exception 'Invalid request'; end if;
  -- Serialize request creation across all targets for this requester.
  if p_action='request' then
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('friend-requester:'||uid::text,0));
  end if;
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

-- Preserve restricted internal execution and existing public invoker wrappers.
revoke all on function centsible_social_private.social_list(text,text), centsible_social_private.friend_action(uuid,text) from public, anon, authenticated;
grant execute on function centsible_social_private.social_list(text,text), centsible_social_private.friend_action(uuid,text) to authenticated;
commit;
