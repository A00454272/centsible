-- Run once after 01-auth-schema.sql and 02-onboarding.sql.
begin;
create schema centsible_learning_private;
revoke all on schema centsible_learning_private from public, anon, authenticated;
grant usage on schema centsible_learning_private to authenticated;
create table public.learning_lessons (
 id integer primary key check (id > 0), level_no integer not null check (level_no between 1 and 5),
 title text not null, body text not null, question text not null,
 options text[] not null check (cardinality(options)=4)
);
create table public.daily_questions (
 id integer primary key check (id > 0), question text not null,
 options text[] not null check (cardinality(options)=4)
);
create table centsible_learning_private.lesson_keys (
 lesson_id integer primary key references public.learning_lessons(id) on delete cascade,
 correct_choice integer not null check (correct_choice between 1 and 4), explanation text not null
);
create table centsible_learning_private.daily_keys (
 question_id integer primary key references public.daily_questions(id) on delete cascade,
 correct_choice integer not null check (correct_choice between 1 and 4), explanation text not null
);
-- Protect private answer keys as an additional security layer.
alter table centsible_learning_private.lesson_keys enable row level security;
alter table centsible_learning_private.daily_keys enable row level security;

revoke all on all tables in schema centsible_learning_private from public, anon, authenticated;
create table public.lesson_results (
 user_id uuid not null references auth.users(id) on delete cascade,
 lesson_id integer not null references public.learning_lessons(id),
 attempts integer not null check (attempts > 0), last_choice integer not null check (last_choice between 1 and 4),
 last_correct boolean not null, explanation text not null, completed_at timestamptz,
 primary key (user_id, lesson_id)
);
create table public.daily_results (
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null, question_id integer not null references public.daily_questions(id),
 choice integer not null check (choice between 1 and 4), correct boolean not null, explanation text not null,
 primary key (user_id, day)
);
create table public.reward_transactions (
 user_id uuid not null references auth.users(id) on delete cascade,
 source_key text not null, cents integer not null check (cents in (5,10)),
 earned_at timestamptz not null default now(), primary key(user_id, source_key)
);
create table public.daily_activity (
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null, primary key(user_id, day)
);
alter table public.learning_lessons enable row level security;
revoke all on public.learning_lessons from public, anon, authenticated;
grant select on public.learning_lessons to authenticated;
create policy learning_lessons_read on public.learning_lessons for select to authenticated using (true);
alter table public.daily_questions enable row level security;
revoke all on public.daily_questions from public, anon, authenticated;
grant select on public.daily_questions to authenticated;
create policy daily_questions_read on public.daily_questions for select to authenticated using (true);
alter table public.lesson_results enable row level security;
revoke all on public.lesson_results from public, anon, authenticated;
grant select on public.lesson_results to authenticated;
create policy lesson_results_read on public.lesson_results for select to authenticated using ((select auth.uid()) = user_id);
alter table public.daily_results enable row level security;
revoke all on public.daily_results from public, anon, authenticated;
grant select on public.daily_results to authenticated;
create policy daily_results_read on public.daily_results for select to authenticated using ((select auth.uid()) = user_id);
alter table public.reward_transactions enable row level security;
revoke all on public.reward_transactions from public, anon, authenticated;
grant select on public.reward_transactions to authenticated;
create policy reward_transactions_read on public.reward_transactions for select to authenticated using ((select auth.uid()) = user_id);
alter table public.daily_activity enable row level security;
revoke all on public.daily_activity from public, anon, authenticated;
grant select on public.daily_activity to authenticated;
create policy daily_activity_read on public.daily_activity for select to authenticated using ((select auth.uid()) = user_id);

insert into public.learning_lessons (id,level_no,title,body,question,options) values
 (1,1,'Income and expenses','Income is money you receive. Expenses are money you spend. Net (take-home) income is the amount left after payroll deductions. Comparing take-home income with expenses helps you understand how much you can save.','You receive $2,400 and spend $1,900 in one month. How much remains?',array['$300','$500','$1,900','$4,300']),
 (2,1,'Needs and wants','Needs are essential costs, such as basic food, housing and transportation. Wants are optional purchases. What counts as essential depends on your circumstances. Reviewing wants can help free money for priorities.','Which expense is usually a need?',array['A luxury watch','A streaming upgrade','Basic groceries','A new gaming console']),
 (3,2,'Build a monthly budget','A budget assigns expected income to expenses, savings and debt payments. Start with take-home income, then list fixed and variable expenses. If planned spending exceeds income, adjust the plan.','Your take-home income is $3,000 and planned spending is $3,200. What should you do?',array['Ignore the difference','Review expenses or increase income','Spend another $200','Treat the deficit as savings']),
 (4,2,'Track spending','Fixed costs tend to stay similar each month; variable costs change. Tracking actual spending lets you compare it with your budget and make realistic adjustments.','Which is usually a variable expense?',array['A fixed monthly rent','A fixed loan payment','A fixed internet plan','Groceries']),
 (5,3,'Emergency funds','An emergency fund is accessible savings for unexpected expenses or lost income. Keep it separate from everyday spending and build it gradually. The right target depends on your essential costs and circumstances.','What is an emergency fund intended for?',array['An unexpected necessary car repair','A planned luxury trip','Daily entertainment','Impulse purchases']),
 (6,3,'Saving consistently','A savings goal identifies an amount and a deadline. Dividing the goal by the number of pay periods or weeks gives a savings target. Automatic transfers can help build the habit.','To save $600 in 12 weeks, how much should you save each week?',array['$25','$50','$60','$72']),
 (7,4,'Debit and credit','Debit purchases typically use money in your account. Credit purchases borrow from a lender and must be repaid. Paying a credit card statement balance in full by the due date can usually avoid purchase interest, subject to the card terms.','Which statement about credit cards is correct?',array['Credit purchases are free money','Credit purchases borrow money','Credit purchases never accrue interest','Credit limits are income']),
 (8,4,'Credit history and interest','Payment history and borrowing patterns can influence credit scores. Late payments can damage credit history. Interest is a cost of borrowing. Paying on time and managing balances responsibly are important habits.','Which habit generally supports a positive credit history?',array['Missing due dates','Maxing out every card','Making payments on time','Ignoring statements']),
 (9,5,'Risk and diversification','Investments can gain or lose value. Diversification means spreading exposure across different investments to reduce concentration risk. It does not eliminate market risk or guarantee a return.','What does diversification aim to reduce?',array['All possible losses','Concentration risk','Every investment fee','The need for research']),
 (10,5,'Compounding and time','Compounding occurs when returns are earned on an initial amount and previously accumulated returns. Actual investment returns can vary or be negative. Longer time horizons can give compounding more opportunity.','At a hypothetical fixed 10% annual return, $100 grows to what after two years with annual compounding?',array['$110','$120','$121','$200']);
insert into centsible_learning_private.lesson_keys values
 (1,2,'$2,400 − $1,900 = $500.'),
 (2,3,'Basic groceries are typically essential; the others are usually optional.'),
 (3,2,'A $200 deficit requires an adjustment to balance the budget.'),
 (4,4,'Grocery costs can change with purchases and prices.'),
 (5,1,'An unexpected essential repair is a typical emergency expense.'),
 (6,2,'$600 ÷ 12 = $50 per week.'),
 (7,2,'A credit card provides borrowed funds that must be repaid.'),
 (8,3,'On-time payments are an important part of credit history.'),
 (9,2,'Diversification reduces dependence on a single investment, but losses remain possible.'),
 (10,3,'$100 × 1.10 × 1.10 = $121. This is an illustration, not a guaranteed return.');
insert into public.daily_questions values
 (1,'Rent is $900 and take-home pay is $2,400. What share goes to rent?',array['About 25%','About 38%','About 50%','About 60%']),
 (2,'Save $25 weekly for 52 weeks. How much is saved before interest?',array['$1,000','$1,200','$1,300','$1,500']),
 (3,'Income is $2,000 and expenses are $1,700. What remains?',array['$300','$700','$1,700','$3,700']),
 (4,'A $100 purchase is discounted 20%. What is the price before tax?',array['$20','$80','$90','$120']),
 (5,'Which is usually a fixed monthly cost?',array['Groceries','Dining out','Fuel','Fixed rent']),
 (6,'You want $1,200 in 6 months. What monthly savings target is needed?',array['$100','$150','$200','$300']),
 (7,'Which action can reduce concentration risk?',array['Diversify investments','Buy only one stock','Borrow to invest more','Ignore fees']);
insert into centsible_learning_private.daily_keys values
 (1,2,'$900 ÷ $2,400 = 37.5%, about 38%.'),
 (2,3,'$25 × 52 = $1,300.'),
 (3,1,'$2,000 − $1,700 = $300.'),
 (4,2,'$100 − $20 = $80.'),
 (5,4,'Fixed rent is normally predictable each month.'),
 (6,3,'$1,200 ÷ 6 = $200.'),
 (7,1,'Diversification spreads exposure; it does not eliminate risk.');

-- Daily question is deterministic by UTC day. No scheduled jobs required.
create function public.current_daily_check() returns jsonb
language sql stable security invoker set search_path = '' as $$
 select jsonb_build_object('id',q.id,'question',q.question,'options',q.options,'day',(now() at time zone 'UTC')::date)
 from public.daily_questions q order by q.id
 offset (select mod(greatest(0,(now() at time zone 'UTC')::date - date '2026-01-01'), greatest(count(*)::integer,1)) from public.daily_questions)
 limit 1;
$$;
-- Internal privileged functions have no exposed Data API schema.
-- They validate caller identity and eligibility, serialize writes, and never accept reward amounts.
create function centsible_learning_private.submit_lesson(p_lesson integer,p_choice integer) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); k centsible_learning_private.lesson_keys%rowtype; ok boolean; d date := (now() at time zone 'UTC')::date;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.user_goals where user_id=uid) then raise exception 'Complete onboarding'; end if;
 if p_choice is null or p_choice not between 1 and 4 then raise exception 'Invalid choice'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,0));
 select * into k from centsible_learning_private.lesson_keys where lesson_id=p_lesson;
 if not found then raise exception 'Unknown lesson'; end if;
 if exists(select 1 from public.learning_lessons l where l.id < p_lesson and not exists(select 1 from public.lesson_results r where r.user_id=uid and r.lesson_id=l.id and r.completed_at is not null)) then raise exception 'Lesson locked'; end if;
 if exists(select 1 from public.lesson_results where user_id=uid and lesson_id=p_lesson and completed_at is not null) then return; end if;
 ok := p_choice=k.correct_choice;
 insert into public.lesson_results(user_id,lesson_id,attempts,last_choice,last_correct,explanation,completed_at)
 values(uid,p_lesson,1,p_choice,ok,k.explanation,case when ok then now() else null end)
 on conflict(user_id,lesson_id) do update set attempts=public.lesson_results.attempts+1,last_choice=excluded.last_choice,last_correct=excluded.last_correct,explanation=excluded.explanation,completed_at=excluded.completed_at;
 if ok then insert into public.reward_transactions(user_id,source_key,cents) values(uid,'lesson:'||p_lesson,10) on conflict do nothing; end if;
 insert into public.daily_activity(user_id,day) values(uid,d) on conflict do nothing;
end;
$$;
create function centsible_learning_private.submit_daily(p_question integer,p_day date,p_choice integer) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); d date := (now() at time zone 'UTC')::date; q jsonb; k centsible_learning_private.daily_keys%rowtype; ok boolean;
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.user_goals where user_id=uid) then raise exception 'Complete onboarding'; end if;
 if p_choice is null or p_choice not between 1 and 4 then raise exception 'Invalid choice'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,0));
 q := public.current_daily_check();
 if q is null or p_day is distinct from d or p_question is distinct from (q->>'id')::integer then raise exception 'Daily question changed'; end if;
 if exists(select 1 from public.daily_results where user_id=uid and day=d) then return; end if;
 select * into strict k from centsible_learning_private.daily_keys where question_id=p_question;
 ok := p_choice=k.correct_choice;
 insert into public.daily_results values(uid,d,p_question,p_choice,ok,k.explanation);
 if ok then insert into public.reward_transactions(user_id,source_key,cents) values(uid,'daily:'||d::text,5) on conflict do nothing; end if;
 insert into public.daily_activity(user_id,day) values(uid,d) on conflict do nothing;
end;
$$;
create function public.submit_lesson(p_lesson integer,p_choice integer) returns void
language sql security invoker set search_path = '' as $$ select centsible_learning_private.submit_lesson(p_lesson,p_choice); $$;
create function public.submit_daily(p_question integer,p_day date,p_choice integer) returns void
language sql security invoker set search_path = '' as $$ select centsible_learning_private.submit_daily(p_question,p_day,p_choice); $$;
-- Compute totals on the database. Current streak survives until the end of the next UTC day.
create function public.learning_stats() returns jsonb
language sql stable security invoker set search_path = '' as $$
 with days as (
 select day,row_number() over(order by day desc)::integer as rn from public.daily_activity where user_id=auth.uid()
 ), current_run as (
 select count(*) as n from days where day+rn-1=(select max(day) from days)
 and (select max(day) from days)>=(now() at time zone 'UTC')::date-1
 ), done as (
 select l.level_no from public.learning_lessons l left join public.lesson_results r on r.lesson_id=l.id and r.user_id=auth.uid() group by l.level_no having count(*)=count(r.completed_at)
 )
 select jsonb_build_object('cents',(select coalesce(sum(cents),0) from public.reward_transactions where user_id=auth.uid()),'streak',(select n from current_run),'lessons',(select count(*) from public.lesson_results where user_id=auth.uid() and completed_at is not null),'levels',(select count(*) from done));
$$;
revoke all on all functions in schema centsible_learning_private from public, anon, authenticated;
grant execute on function centsible_learning_private.submit_lesson(integer,integer), centsible_learning_private.submit_daily(integer,date,integer) to authenticated;
revoke all on function public.current_daily_check(), public.submit_lesson(integer,integer), public.submit_daily(integer,date,integer), public.learning_stats() from public, anon, authenticated;
grant execute on function public.current_daily_check(), public.submit_lesson(integer,integer), public.submit_daily(integer,date,integer), public.learning_stats() to authenticated;
commit;
