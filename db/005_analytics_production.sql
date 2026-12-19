-- Separate live activity from the pilot, limit ingestion, preserve existing history.
begin;
alter table public.admulti_analytics_events add column if not exists environment text not null default 'preview' check(environment in ('preview','production'));
create index if not exists admulti_analytics_environment_time_idx on public.admulti_analytics_events(environment,occurred_at desc);
alter table admulti_private.analytics_admins add column if not exists production_ready_at timestamptz;
alter table admulti_private.analytics_admins add column if not exists password_baseline text;
-- A private fingerprint of the existing password hash, never the password.
update admulti_private.analytics_admins a set password_baseline=md5(u.encrypted_password)
from auth.users u where u.id=a.user_id and a.production_ready_at is null and a.password_baseline is null;

-- Atomic ceilings for the public live ingestion gateway, no IP-based tracking.
create table if not exists admulti_private.analytics_ingest_quota (
  id boolean primary key default true check(id),
  minute_at timestamptz not null,
  minute_count integer not null,
  day_at date not null,
  day_count integer not null
);
alter table admulti_private.analytics_ingest_quota enable row level security;
revoke all on admulti_private.analytics_ingest_quota from public, anon, authenticated;
create or replace function admulti_private.enforce_analytics_quota()
returns trigger language plpgsql security definer set search_path = '' as $$
declare accepted boolean;
begin
  if new.environment <> 'production' then return new; end if;
  insert into admulti_private.analytics_ingest_quota as q(id,minute_at,minute_count,day_at,day_count)
  values(true,date_trunc('minute',now()),1,(now() at time zone 'America/Sao_Paulo')::date,1)
  on conflict(id) do update set
    minute_count=case when q.minute_at=excluded.minute_at then q.minute_count+1 else 1 end,
    minute_at=excluded.minute_at,
    day_count=case when q.day_at=excluded.day_at then q.day_count+1 else 1 end,
    day_at=excluded.day_at
  where (q.minute_at<>excluded.minute_at or q.minute_count<120)
    and (q.day_at<>excluded.day_at or q.day_count<3000)
  returning true into accepted;
  if accepted is not true then return null; end if;
  return new;
end $$;
revoke all on function admulti_private.enforce_analytics_quota() from public,anon,authenticated;
drop trigger if exists admulti_analytics_quota on public.admulti_analytics_events;
create trigger admulti_analytics_quota before insert on public.admulti_analytics_events
for each row execute function admulti_private.enforce_analytics_quota();

create or replace function admulti_private.analytics_summary_environment(p_days integer, p_piece text, p_channel text, p_environment text)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare result jsonb;
begin
  if auth.uid() is null or not exists (
    select 1 from admulti_private.analytics_admins a where a.user_id = auth.uid() and (a.expires_at is null or a.expires_at > now())
      and (p_environment = 'preview' or (p_environment = 'production' and a.production_ready_at is not null and exists (select 1 from auth.sessions s where s.user_id=a.user_id and s.id::text = auth.jwt()->>'session_id' and s.created_at >= a.production_ready_at)))
  ) then
    raise exception 'Access denied' using errcode = '42501';
  end if;
  if p_environment is null or p_environment not in ('preview','production') or p_days is null or p_days not in (7, 30, 90)
    or p_piece is null or p_piece not in ('all','unattributed','adm-001','szr-google-001')
    or p_channel is null or p_channel not in ('all','nfc','qr','unknown') then
    raise exception 'Invalid filter' using errcode = '22023';
  end if;
  with filtered as materialized (
    select occurred_at, kind, piece, channel, action, route, session_id, device_type, country
    from public.admulti_analytics_events
    where environment = p_environment and occurred_at >= (((now() at time zone 'America/Sao_Paulo')::date - (p_days - 1))::timestamp at time zone 'America/Sao_Paulo')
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

revoke all on function admulti_private.analytics_summary_environment(integer,text,text,text) from public,anon,authenticated;
grant execute on function admulti_private.analytics_summary_environment(integer,text,text,text) to authenticated;
create or replace function admulti_private.analytics_summary(p_days integer,p_piece text,p_channel text)
returns jsonb language sql stable security invoker set search_path = '' as $$
select admulti_private.analytics_summary_environment(p_days,p_piece,p_channel,'preview');
$$;
revoke all on function admulti_private.analytics_summary(integer,text,text) from public,anon,authenticated;
grant execute on function admulti_private.analytics_summary(integer,text,text) to authenticated;
create or replace function public.admulti_analytics_summary_live(p_days integer,p_piece text,p_channel text)
returns jsonb language sql stable security invoker set search_path = '' as $$
select admulti_private.analytics_summary_environment(p_days,p_piece,p_channel,'production');
$$;
revoke all on function public.admulti_analytics_summary_live(integer,text,text) from public,anon,authenticated;
grant execute on function public.admulti_analytics_summary_live(integer,text,text) to authenticated;
commit;
