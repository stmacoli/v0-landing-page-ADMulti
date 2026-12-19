-- Run only in a dedicated ADMulti Supabase project.
begin;

create table if not exists public.admulti_analytics_events (
  id uuid primary key,
  occurred_at timestamptz not null default now(),
  kind text not null check (kind in ('redirect_open', 'page_view', 'link_click')),
  route text not null check (length(route) between 1 and 100),
  piece text check (piece in ('adm-001', 'szr-google-001')),
  channel text not null check (channel in ('nfc', 'qr', 'unknown')),
  action text check (action in ('whatsapp', 'services', 'portfolio', 'save_contact', 'home', 'google_review')),
  session_id uuid,
  device_type text not null check (device_type in ('mobile', 'desktop', 'tablet', 'unknown')),
  country text check (country ~ '^[A-Z]{2}$'),
  constraint admulti_piece_required check (piece is not null or channel = 'unknown'),
  constraint admulti_event_shape check (
    (kind = 'redirect_open' and piece is not null and session_id is null and (action is null or action = 'google_review')) or
    (kind = 'page_view' and action is null and route in ('/', '/links', '/servicos', '/portfolio')) or
    (kind = 'link_click' and action is not null and action in ('whatsapp', 'services', 'portfolio', 'save_contact', 'home') and route = '/links')
  )
);

alter table public.admulti_analytics_events enable row level security;
revoke all on public.admulti_analytics_events from public, anon, authenticated;
grant select, insert, delete on public.admulti_analytics_events to service_role;

create index if not exists admulti_analytics_time_idx on public.admulti_analytics_events (occurred_at desc);
create index if not exists admulti_analytics_piece_idx on public.admulti_analytics_events (piece, occurred_at desc);
create index if not exists admulti_analytics_session_idx on public.admulti_analytics_events (session_id, occurred_at) where session_id is not null;

create or replace view public.admulti_analytics_daily
with (security_invoker = true) as
select
  (occurred_at at time zone 'America/Sao_Paulo')::date as day,
  piece, channel, route, kind, action, device_type, country,
  count(*) as event_count,
  count(distinct session_id) as opted_in_sessions
from public.admulti_analytics_events
group by 1,2,3,4,5,6,7,8;

revoke all on public.admulti_analytics_daily from public, anon, authenticated;
grant select on public.admulti_analytics_daily to service_role;

-- The owner must schedule retention before enabling public ingestion. Example:
-- delete from public.admulti_analytics_events where occurred_at < now() - interval '90 days';
-- Use a database role authorized to delete and a daily scheduled job.

commit;
