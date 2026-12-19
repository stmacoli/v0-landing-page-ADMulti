-- Apply only in the dedicated ADMulti database, after confirming pg_cron is available.
-- Retain individual events for 90 days. Change this window only after reviewing business needs.
create extension if not exists pg_cron;
select cron.schedule(
  'admulti-analytics-retention',
  '15 6 * * *',
  $$delete from public.admulti_analytics_events where occurred_at < now() - interval '90 days'$$
);
