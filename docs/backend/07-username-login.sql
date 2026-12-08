-- Additive, safe to rerun. Apply via SQL Editor as project database administrator.
-- The private lookup deliberately serves only the trusted backend service_role,
-- not end users. No email mappings are exposed to anon/authenticated clients.
begin;
create schema if not exists centsible_auth_private;
revoke all on schema centsible_auth_private from public, anon, authenticated;
grant usage on schema centsible_auth_private to service_role;

create or replace function centsible_auth_private.login_email_for_username(p_username text)
returns text language sql stable security definer set search_path = '' as $$
  select u.email::text
  from public.profiles p
  join auth.users u on u.id = p.user_id
  where p_username ~ '^[A-Za-z0-9_]{3,24}$'
    and lower(p.username) = lower(p_username)
    and u.email is not null
  limit 1;
$$;
revoke all on function centsible_auth_private.login_email_for_username(text) from public, anon, authenticated;
grant execute on function centsible_auth_private.login_email_for_username(text) to service_role;

create or replace function public.login_email_for_username(p_username text)
returns text language sql stable security invoker set search_path = '' as $$
  select centsible_auth_private.login_email_for_username(p_username);
$$;
revoke all on function public.login_email_for_username(text) from public, anon, authenticated;
grant execute on function public.login_email_for_username(text) to service_role;
commit;

-- Expected: false, false, true. No personal data is returned by this check.
select has_function_privilege('anon','public.login_email_for_username(text)','EXECUTE') as anon_can_execute,
       has_function_privilege('authenticated','public.login_email_for_username(text)','EXECUTE') as learner_can_execute,
       has_function_privilege('service_role','public.login_email_for_username(text)','EXECUTE') as backend_can_execute;
