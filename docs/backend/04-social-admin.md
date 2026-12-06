# Social and administration (Sprints 06–07)

Run `04-social-admin.sql` once in SQL Editor after the first three SQL files. Keep `centsible_social_private` and `centsible_learning_private` outside the exposed Data API schemas. All privileged functions validate `auth.uid()` and administrator functions check `user_roles` in the database. No service role key is needed.

To assign the first administrator, use the trusted Supabase SQL Editor, replacing the username below with your exact Centsible username:

```sql
insert into public.user_roles (user_id, role)
select user_id, 'admin' from public.profiles where lower(username)=lower('YOUR_USERNAME')
on conflict (user_id) do update set role=excluded.role;
```

Check that one row was affected, then refresh your profile or visit `/admin`. Admin role changes are intentionally reserved for SQL Editor. Do not grant roles from a browser.

For a second demo learner without sending mail, use Authentication > Users > Add user > Create new user, auto-confirm the email if the dashboard offers that option, and choose a password. This is a manually provisioned test account, not proof of public sign-up. Complete profile and goal setup from a separate browser profile.

- Search and suggestions return only public usernames for onboarded learners. Accepted friends see aggregate progress, not real names, email addresses or financial goals.
- Requests can be sent, accepted, declined, cancelled and removed. One record per unordered pair prevents duplicates.
- Administrators can view platform counts, list up to 200 completed profiles, and hide accounts from discovery/new friend requests. This is not account suspension or deletion.
- Administrators may append new lessons to Level 5 and edit existing titles and lesson bodies. Published quiz questions/answers are read-only to preserve historical grading. Daily questions can be added and edited before they enter the rotation on the next UTC day.
- No payments, custom SMTP, or new dependencies. Password recovery and production email restrictions remain unresolved.

Essential checks: build and lint; send/accept/remove a friend request using two accounts; ordinary learner cannot open `/admin` or call admin RPC; admin can edit lesson text and create a future daily question. Review Supabase Security Advisor and confirm RLS on both new tables.
