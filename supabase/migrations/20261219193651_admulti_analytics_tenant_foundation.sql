-- Additive: first internal tenant. Existing global-admin RPC and collectors remain unchanged.
-- This migration is applied to the dedicated analytics project, never the portfolio project.
begin;

create table admulti_private.analytics_clients (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^ADM-[0-9]{4,8}$'),
  name text not null check (length(name) between 1 and 120),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table admulti_private.analytics_client_memberships (
  client_id uuid not null references admulti_private.analytics_clients(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  member_role text not null check (member_role in ('owner','viewer')),
  active boolean not null default true,
  activated_at timestamptz not null default now(),
  primary key (client_id,user_id)
);
create index analytics_client_memberships_user_idx on admulti_private.analytics_client_memberships(user_id,client_id);
create table admulti_private.analytics_client_pieces (
  piece text primary key check (piece ~ '^[a-z0-9-]{1,64}$'),
  client_id uuid not null references admulti_private.analytics_clients(id) on delete restrict
);
create index analytics_client_pieces_client_idx on admulti_private.analytics_client_pieces(client_id);
alter table admulti_private.analytics_clients enable row level security;
alter table admulti_private.analytics_client_memberships enable row level security;
alter table admulti_private.analytics_client_pieces enable row level security;
revoke all on admulti_private.analytics_clients,admulti_private.analytics_client_memberships,admulti_private.analytics_client_pieces from public,anon,authenticated,service_role;

insert into admulti_private.analytics_clients(code,name) values ('ADM-0001','ADMulti');
insert into admulti_private.analytics_client_pieces(piece,client_id)
select 'adm-001',id from admulti_private.analytics_clients where code='ADM-0001';
-- Explicitly associate only the previously authorized corporate account; do not invite anyone else.
-- Membership is independent of the global administrator authorization.
insert into admulti_private.analytics_client_memberships(client_id,user_id,member_role,activated_at)
select c.id,a.user_id,'owner',a.production_ready_at
from admulti_private.analytics_clients c cross join admulti_private.analytics_admins a
join auth.users u on u.id=a.user_id
where c.code='ADM-0001' and lower(u.email)='contato@admulti.com.br'
  and a.production_ready_at is not null and (a.expires_at is null or a.expires_at>now());
do $$ begin
  if (select count(*) from admulti_private.analytics_client_memberships) <> 1 then
    raise exception 'Expected exactly one previously authorized ADMulti administrator';
  end if;
end $$;

alter table public.admulti_analytics_events add column client_id uuid references admulti_private.analytics_clients(id) on delete restrict;
create index admulti_analytics_client_environment_time_idx on public.admulti_analytics_events(client_id,environment,occurred_at desc);
-- The current collector serves only ADMulti's site. Historical unattributed page events belong
-- to it; card adm-001 also belongs to it. Unmapped pieces (including Studio Zileide) stay NULL.
update public.admulti_analytics_events e
set client_id=c.id
from admulti_private.analytics_clients c
where c.code='ADM-0001' and (e.piece='adm-001' or (e.piece is null and e.route in ('/','/links','/servicos','/portfolio')));

-- Derive ownership server-side, never accept it from the browser or the ingestion payload.
-- When adding external websites, introduce verified site attribution BEFORE using this collector
-- for them. The default belongs only to the existing ADMulti collector.
create function admulti_private.assign_analytics_client()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.client_id := null;
  if new.piece is not null then
    select p.client_id into new.client_id from admulti_private.analytics_client_pieces p where p.piece=new.piece;
  elsif new.route in ('/','/links','/servicos','/portfolio') then
    select c.id into new.client_id from admulti_private.analytics_clients c where c.code='ADM-0001';
  end if;
  return new;
end $$;
revoke all on function admulti_private.assign_analytics_client() from public,anon,authenticated,service_role;
create trigger admulti_analytics_assign_client before insert on public.admulti_analytics_events
for each row execute function admulti_private.assign_analytics_client();

-- A private aggregate function is the only customer read path. No direct table access is granted.
-- Explicit membership, active client and real session created after activation are checked every time.
create function admulti_private.analytics_client_summary_environment(p_code text,p_days integer,p_piece text,p_channel text,p_environment text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare result jsonb; tenant admulti_private.analytics_clients%rowtype;
begin
  if p_code is null or p_code !~ '^ADM-[0-9]{4,8}$' or auth.uid() is null then
    raise exception 'Access denied' using errcode='42501';
  end if;
  select c.* into tenant
  from admulti_private.analytics_clients c join admulti_private.analytics_client_memberships m on m.client_id=c.id
  where c.code=p_code and c.active and m.active and m.user_id=auth.uid()
    and exists(select 1 from auth.sessions s where s.user_id=m.user_id and s.id::text=auth.jwt()->>'session_id' and s.created_at>=m.activated_at);
  if not found then raise exception 'Access denied' using errcode='42501'; end if;
  if p_environment is null or p_environment not in ('preview','production') or p_days is null or p_days not in (7,30,90)
    or p_piece is null or (p_piece not in ('all','unattributed') and not exists (
      select 1 from admulti_private.analytics_client_pieces p where p.client_id=tenant.id and p.piece=p_piece))
    or p_channel is null or p_channel not in ('all','nfc','qr','unknown') then
    raise exception 'Invalid filter' using errcode='22023';
  end if;
  with filtered as materialized (
    select occurred_at, kind, piece, channel, action, route, session_id, device_type, country
    from public.admulti_analytics_events
    where client_id=tenant.id and environment = p_environment and occurred_at >= (((now() at time zone 'America/Sao_Paulo')::date - (p_days - 1))::timestamp at time zone 'America/Sao_Paulo')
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
  return jsonb_build_object('client',jsonb_build_object('code',tenant.code,'name',tenant.name),'summary',result);
end $$;
revoke all on function admulti_private.analytics_client_summary_environment(text,integer,text,text,text) from public,anon,authenticated,service_role;
grant execute on function admulti_private.analytics_client_summary_environment(text,integer,text,text,text) to authenticated;
create function public.admulti_analytics_client_summary_live(p_code text,p_days integer,p_piece text,p_channel text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select admulti_private.analytics_client_summary_environment(p_code,p_days,p_piece,p_channel,'production');
$$;
create function public.admulti_analytics_client_summary_preview(p_code text,p_days integer,p_piece text,p_channel text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select admulti_private.analytics_client_summary_environment(p_code,p_days,p_piece,p_channel,'preview');
$$;
revoke all on function public.admulti_analytics_client_summary_live(text,integer,text,text),public.admulti_analytics_client_summary_preview(text,integer,text,text) from public,anon,authenticated,service_role;
grant execute on function public.admulti_analytics_client_summary_live(text,integer,text,text),public.admulti_analytics_client_summary_preview(text,integer,text,text) to authenticated;

-- Check partitioning in the same transaction. Never assign the Studio's existing events to ADMulti.
do $$ begin
  if exists(select 1 from public.admulti_analytics_events where piece='szr-google-001' and client_id is not null) then
    raise exception 'Unexpected attribution of Studio events';
  end if;
  if exists(select 1 from public.admulti_analytics_events where (piece='adm-001' or (piece is null and route in ('/','/links','/servicos','/portfolio'))) and client_id is null) then
    raise exception 'Missing internal tenant attribution';
  end if;
  if pg_catalog.has_table_privilege('authenticated','public.admulti_analytics_events','SELECT') then
    raise exception 'Raw event access must remain blocked';
  end if;
end $$;
commit;
