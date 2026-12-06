-- Read-only inspection. Do not execute prior migrations again.
select schemaname, tablename, rowsecurity from pg_tables
where schemaname in ('centsible_learning_private','centsible_social_private')
   or (schemaname='public' and tablename in ('profiles','private_profiles','user_roles','financial_goals','user_goals','learning_levels','learning_lessons','daily_questions','lesson_results','daily_results','reward_transactions','daily_activity'))
order by schemaname,tablename;

select n.nspname as schema_name,p.proname as function_name,p.prosecdef as security_definer,
       has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname in ('centsible_learning_private','centsible_social_private')
   or (n.nspname='public' and p.proname in ('save_profile','current_daily_check','submit_lesson','submit_daily','learning_stats','social_list','friend_action','admin_snapshot','admin_visibility','admin_save_content','admin_save_level','admin_save_level_content'))
order by 1,2;

select table_schema,table_name,grantee,privilege_type from information_schema.role_table_grants
where table_schema in ('centsible_learning_private','centsible_social_private','public') and grantee in ('anon','authenticated')
order by 1,2,3,4;
