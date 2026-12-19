-- Dedicated ADMulti database. Only manually authorized Auth user IDs may read summaries.
begin;
create schema if not exists admulti_private;
revoke all on schema admulti_private from public, anon, authenticated;
grant usage on schema admulti_private to authenticated;
create table if not exists admulti_private.analytics_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table admulti_private.analytics_admins enable row level security;
revoke all on admulti_private.analytics_admins from public, anon, authenticated;
create or replace function admulti_private.analytics_summary(p_days integer, p_piece text, p_channel text)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare result jsonb;
begin
  if auth.uid() is null or not exists (
    select 1 from admulti_private.analytics_admins a where a.user_id = auth.uid()
  ) then
    raise exception 'Access denied' using errcode = '42501';
  end if;
  if p_days is null or p_days not in (7, 30, 90)
    or p_piece is null or p_piece not in ('all','unattributed','adm-001','szr-google-001')
    or p_channel is null or p_channel not in ('all','nfc','qr','unknown') then
    raise exception 'Invalid filter' using errcode = '22023';
  end if;
  with filtered as materialized (
    select occurred_at, kind, piece, channel, action, route, session_id, device_type, country
    from public.admulti_analytics_events
    where occurred_at >= (((now() at time zone 'America/Sao_Paulo')::date - (p_days - 1))::timestamp at time zone 'America/Sao_Paulo')
    and (p_piece = 'all' or (p_piece = 'unattributed' and piece is null) or piece = p_piece)
    and (p_channel = 'all' or channel = p_channel)
  ),
  totals as (
    select count(*) filter (where kind='redirect_open') as opens,
      count(*) filter (where kind='page_view') as views,
      count(*) filter (where kind='link_click') as clicks,
      count(distinct session_id) as sessions,
      count(*) filter (where action='google_review') as review_opens
    from filtered
  ),
  day_counts as (
    select (occurred_at at time zone 'America/Sao_Paulo')::date as day,
      count(*) filter (where kind='redirect_open') as opens,
      count(*) filter (where kind='page_view') as views,
      count(*) filter (where kind='link_click') as clicks
    from filtered group by 1 order by 1
  ),
  origin_counts as (
    select coalesce(piece,'unattributed') as piece, channel,
      count(*) filter (where kind='redirect_open') as opens,
      count(*) filter (where kind='page_view') as views,
      count(*) filter (where kind='link_click') as clicks
    from filtered group by 1,2 order by 1,2
  ),
  action_counts as (
    select action, count(*) as total from filtered where action is not null group by 1 order by 2 desc,1
  ),
  device_counts as (
    select device_type, count(*) as total from filtered where kind='redirect_open' group by 1 order by 2 desc,1
  ),
  route_counts as (
    select route, count(*) as total from filtered where kind='page_view' group by 1 order by 2 desc,1
  )
  select jsonb_build_object(
    'totals', (select to_jsonb(totals) from totals),
    'daily', coalesce((select jsonb_agg(to_jsonb(day_counts) order by day) from day_counts),'[]'::jsonb),
    'origins', coalesce((select jsonb_agg(to_jsonb(origin_counts) order by piece,channel) from origin_counts),'[]'::jsonb),
    'actions', coalesce((select jsonb_agg(to_jsonb(action_counts) order by total desc,action) from action_counts),'[]'::jsonb),
    'devices', coalesce((select jsonb_agg(to_jsonb(device_counts) order by total desc,device_type) from device_counts),'[]'::jsonb),
    'routes', coalesce((select jsonb_agg(to_jsonb(route_counts) order by total desc,route) from route_counts),'[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function admulti_private.analytics_summary(integer,text,text) from public, anon, authenticated;
grant execute on function admulti_private.analytics_summary(integer,text,text) to authenticated;
-- Public RPC runs as invoker; private routine independently checks the user UUID.
create or replace function public.admulti_analytics_summary(p_days integer, p_piece text, p_channel text)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select admulti_private.analytics_summary(p_days,p_piece,p_channel); $$;
revoke all on function public.admulti_analytics_summary(integer,text,text) from public, anon, authenticated;
grant execute on function public.admulti_analytics_summary(integer,text,text) to authenticated;
commit;
