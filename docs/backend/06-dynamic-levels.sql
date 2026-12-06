-- Apply once after 04-social-admin.sql. 05-release-audit.sql is read-only.
-- Additive migration: preserves existing lesson IDs, answers, results and rewards.
begin;
create table public.learning_levels (
  level_no integer primary key check (level_no > 0),
  name text not null check (char_length(trim(name)) between 1 and 60)
);
create unique index learning_levels_name_unique on public.learning_levels(lower(trim(name)));
alter table public.learning_levels enable row level security;
revoke all on public.learning_levels from public, anon, authenticated;
grant select on public.learning_levels to authenticated;
create policy learning_levels_read on public.learning_levels for select to authenticated using (true);
insert into public.learning_levels(level_no,name) values
  (1,'Basics'),(2,'Budgeting'),(3,'Saving'),(4,'Debit & Credit'),(5,'Investing');
-- The original inline CHECK has this automatically generated name.
alter table public.learning_lessons drop constraint learning_lessons_level_no_check;
alter table public.learning_lessons add constraint learning_lessons_level_fk foreign key(level_no) references public.learning_levels(level_no);
create index learning_lessons_level_no_idx on public.learning_lessons(level_no);

-- Same content lock as existing admin functions; IDs stay chronological.
create function centsible_social_private.admin_save_level(p_level integer,p_name text) returns integer
language plpgsql security definer set search_path='' as $$
declare latest integer; new_level integer;
begin
  perform centsible_social_private.assert_admin();
  if p_level is null or p_level<0 or p_name is null or char_length(trim(p_name)) not between 1 and 60 then raise exception 'Invalid level'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('centsible-admin-content',0));
  if p_level>0 then
    update public.learning_levels set name=trim(p_name) where level_no=p_level;
    if not found then raise exception 'Unknown level'; end if;
    return p_level;
  end if;
  select max(level_no) into latest from public.learning_levels;
  if latest is not null and not exists(select 1 from public.learning_lessons where level_no=latest) then raise exception 'Add a lesson to the newest level first'; end if;
  new_level:=coalesce(latest,0)+1;
  insert into public.learning_levels(level_no,name) values(new_level,trim(p_name));
  return new_level;
end; $$;

create function centsible_social_private.admin_save_level_content(p_kind text,p_id integer,p_title text,p_body text,p_question text,p_options text[],p_correct integer,p_explanation text,p_level integer) returns integer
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
    if p_level is null or p_level is distinct from (select max(level_no) from public.learning_levels) then
      raise exception 'New lessons must append to the newest level';
    end if;
    select coalesce(max(id),0)+1 into new_id from public.learning_lessons;
    insert into public.learning_lessons(id,level_no,title,body,question,options) values(new_id,p_level,trim(p_title),trim(p_body),trim(p_question),p_options);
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


-- Old deployed client can still edit lessons and daily questions; its Level 5
-- creation form cannot accidentally add to a newer level.
create or replace function centsible_social_private.admin_save_content(p_kind text,p_id integer,p_title text,p_body text,p_question text,p_options text[],p_correct integer,p_explanation text) returns integer
language sql security definer set search_path='' as $$
  select centsible_social_private.admin_save_level_content(p_kind,p_id,p_title,p_body,p_question,p_options,p_correct,p_explanation,5);
$$;

create function public.admin_save_level(p_level integer,p_name text) returns integer
language sql security invoker set search_path='' as $$ select centsible_social_private.admin_save_level(p_level,p_name); $$;
create function public.admin_save_level_content(p_kind text,p_id integer,p_title text,p_body text,p_question text,p_options text[],p_correct integer,p_explanation text,p_level integer) returns integer
language sql security invoker set search_path='' as $$ select centsible_social_private.admin_save_level_content(p_kind,p_id,p_title,p_body,p_question,p_options,p_correct,p_explanation,p_level); $$;
revoke all on function public.admin_save_level(integer,text), centsible_social_private.admin_save_level(integer,text), public.admin_save_level_content(text,integer,text,text,text,text[],integer,text,integer), centsible_social_private.admin_save_level_content(text,integer,text,text,text,text[],integer,text,integer) from public, anon, authenticated;
grant execute on function public.admin_save_level(integer,text), centsible_social_private.admin_save_level(integer,text), public.admin_save_level_content(text,integer,text,text,text,text[],integer,text,integer), centsible_social_private.admin_save_level_content(text,integer,text,text,text,text[],integer,text,integer) to authenticated;
commit;
