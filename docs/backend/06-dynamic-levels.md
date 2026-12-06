# Dynamic curriculum

Apply `06-dynamic-levels.sql` once to the existing database after 04-social-admin.sql. 05-release-audit.sql is read-only. Save a database backup first. This transaction preserves all existing IDs and rows. Run the updated audit afterward.

- The original five levels are seeded; all new levels are appended.
- Admins may create and rename levels, add lessons to the newest level, and edit existing lesson titles/bodies. An empty newest level is shown as Coming soon; add a lesson before creating another level.
- Published quiz answers stay immutable. Adding a lesson to a prior level or moving/deleting levels is intentionally unavailable: unlocking remains chronological by lesson ID and existing earned rewards are never recalculated. Adding a lesson to the newest completed level can reopen that level until the learner completes it.
- No new dependencies or paid services. Keep the two private schemas unexposed.
- Apply SQL before deploying updated code; do not create levels using the new UI until the new frontend is deployed if other users still use the older frontend. Old RPC signature remains compatible for existing content edits, daily questions and Level 5 creation while Level 5 is last.

## Check after migration

```sql
select l.level_no,l.name,count(q.id) as lessons from public.learning_levels l left join public.learning_lessons q using(level_no) group by l.level_no,l.name order by l.level_no;
select rowsecurity from pg_tables where schemaname='public' and tablename='learning_levels';
```

Expected: five original rows with original lesson counts and RLS true. Test creating level 6, adding its first lesson, renaming it, reviewing completed lessons, and checking non-admin denial of the new RPCs. Test a seventh level if desired.
