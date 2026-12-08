-- Read-only audit. No records or credentials returned. Run as database administrator.
select schemaname,tablename,rowsecurity from pg_tables
where schemaname in ('centsible_learning_private','centsible_social_private')
   or (schemaname='public' and tablename in ('profiles','private_profiles','user_roles','financial_goals','user_goals','learning_levels','learning_lessons','daily_questions','lesson_results','daily_results','reward_transactions','daily_activity'))
order by 1,2;
select has_function_privilege('anon','public.login_email_for_username(text)','EXECUTE') as anon_lookup,
       has_function_privilege('authenticated','public.login_email_for_username(text)','EXECUTE') as learner_lookup,
       has_function_privilege('service_role','public.login_email_for_username(text)','EXECUTE') as server_lookup;
select has_table_privilege('authenticated','public.reward_transactions','INSERT') as learner_reward_insert,
       has_table_privilege('authenticated','public.user_roles','UPDATE') as learner_role_update,
       has_table_privilege('authenticated','centsible_learning_private.lesson_keys','SELECT') as learner_answer_keys,
       has_table_privilege('authenticated','centsible_social_private.connections','UPDATE') as learner_direct_friend_update;
select column_name,column_default,is_nullable from information_schema.columns
where table_schema='public' and table_name='user_goals' and column_name='share_goal';
-- Expected: all RLS true; lookup false/false/true; four write/read checks false; sharing default false and not nullable.
-- Actual cross-account and admin RPC authorization still requires authenticated tests.
