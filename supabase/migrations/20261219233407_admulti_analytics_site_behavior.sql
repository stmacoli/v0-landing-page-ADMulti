-- Forward-compatible site measurement: keep old event shapes, attribution and existing links.
begin;
alter table public.admulti_analytics_events
  add column source text check(source in ('direct','internal','google','instagram','facebook','linkedin','other_search','other_campaign','referral','qr','nfc')),
  add column visible_seconds integer check(visible_seconds between 0 and 600 and visible_seconds%5=0),
  add column scroll_depth integer check(scroll_depth in (0,25,50,75,100));
alter table public.admulti_analytics_events drop constraint admulti_analytics_events_action_check,
  drop constraint admulti_analytics_events_kind_check, drop constraint admulti_event_shape;
alter table public.admulti_analytics_events add constraint admulti_analytics_events_action_check check(action in ('whatsapp','services','portfolio','save_contact','home','email','contact','cases','client_website','google_review')),
  add constraint admulti_analytics_events_kind_check check(kind in ('redirect_open','page_view','link_click','engagement')),
  add constraint admulti_event_shape check (
    (source is null and visible_seconds is null and scroll_depth is null and (
      (kind='redirect_open' and piece is not null and session_id is null and (action is null or action='google_review')) or
      (kind='page_view' and action is null and route in ('/','/links','/servicos','/portfolio')) or
      (kind='link_click' and action is not null and route='/links' and action in ('whatsapp','services','portfolio','save_contact','home'))
    )) or (
      source is not null and (piece is null or piece='adm-001') and route in ('/','/links','/servicos','/portfolio','/servicos/webs','/servicos/links','/servicos/nfc','/servicos/analytics','/servicos/support','/servicos/presenca-digital','/servicos/presenca-digital/google','/servicos/presenca-digital/sites','/servicos/presenca-digital/dominios-e-hospedagem','/servicos/presenca-digital/email-profissional','/servicos/presenca-digital/seo-local','/servicos/presenca-digital/cartoes-nfc','/servicos/presenca-digital/plaquetas-nfc','/servicos/presenca-digital/chaveiros-nfc','/cases','/cases/studio-zileide-rocha','/sobre','/contato') and
      (source not in ('qr','nfc') or (piece is not distinct from 'adm-001' and channel=source)) and
      (piece is distinct from 'adm-001' or channel='unknown' or source=channel) and (
        (kind='page_view' and action is null and visible_seconds is null and scroll_depth is null) or
        (kind='link_click' and action is not null and action in ('whatsapp','services','portfolio','save_contact','home','email','contact','cases','client_website') and visible_seconds is null and scroll_depth is null) or
        (kind='engagement' and action is null and session_id is not null and visible_seconds is not null and scroll_depth is not null)
      )
    )
  );
-- Existing ownership remains authoritative; new approved routes of the institutional site belong to ADM-0001.
create or replace function admulti_private.assign_analytics_client()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.client_id := null;
  if new.piece is not null then
    select p.client_id into new.client_id from admulti_private.analytics_client_pieces p where p.piece=new.piece;
  elsif new.route in ('/','/links','/servicos','/portfolio','/servicos/webs','/servicos/links','/servicos/nfc','/servicos/analytics','/servicos/support','/servicos/presenca-digital','/servicos/presenca-digital/google','/servicos/presenca-digital/sites','/servicos/presenca-digital/dominios-e-hospedagem','/servicos/presenca-digital/email-profissional','/servicos/presenca-digital/seo-local','/servicos/presenca-digital/cartoes-nfc','/servicos/presenca-digital/plaquetas-nfc','/servicos/presenca-digital/chaveiros-nfc','/cases','/cases/studio-zileide-rocha','/sobre','/contato') then
    select c.id into new.client_id from admulti_private.analytics_clients c where c.code='ADM-0001';
  end if;
  return new;
end $$;

-- Only the existing scoped RPC can access aggregates. No new role grants.
create or replace function admulti_private.analytics_client_summary_environment(p_code text,p_days integer,p_piece text,p_channel text,p_environment text)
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
    select occurred_at, kind, piece, channel, action, route, session_id, device_type, country, source, visible_seconds, scroll_depth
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
    from filtered where kind<>'engagement' group by 1 order by 1
  ),
  origin_counts as (
    select coalesce(piece,'unattributed') as piece, channel,
      count(*) filter (where kind='redirect_open') as opens,
      count(*) filter (where kind='page_view') as views,
      count(*) filter (where kind='link_click') as clicks
    from filtered where kind<>'engagement' group by 1,2 order by 1,2
  ),
  action_counts as (
    select action, count(*) as total from filtered where action is not null group by 1 order by 2 desc,1
  ),
  device_counts as (
    select device_type, count(*) as total from filtered where kind='redirect_open' group by 1 order by 2 desc,1
  ),
  route_counts as (
    select route, count(*) as total from filtered where kind='page_view' group by 1 order by 2 desc,1
  ),
  traffic_counts as (
    select coalesce(source,'unclassified') as source,
      count(*) filter(where kind='page_view') as views,
      count(*) filter(where kind='link_click') as clicks
    from filtered where kind in ('page_view','link_click') group by 1
  ),
  engagement_totals as (
    select count(*) as samples, round(avg(visible_seconds))::int as avg_visible_seconds,
      count(*) filter(where scroll_depth>=75) as reached_75
    from filtered where kind='engagement'
  ),
  engagement_pages as (
    select route,count(*) as samples,round(avg(visible_seconds))::int as avg_visible_seconds,
      count(*) filter(where scroll_depth>=75) as reached_75
    from filtered where kind='engagement' group by route
  )
  select jsonb_build_object(
    'totals', (select to_jsonb(totals) from totals),
    'daily', coalesce((select jsonb_agg(to_jsonb(day_counts) order by day) from day_counts),'[]'::jsonb),
    'origins', coalesce((select jsonb_agg(to_jsonb(origin_counts) order by piece,channel) from origin_counts),'[]'::jsonb),
    'actions', coalesce((select jsonb_agg(to_jsonb(action_counts) order by total desc,action) from action_counts),'[]'::jsonb),
    'devices', coalesce((select jsonb_agg(to_jsonb(device_counts) order by total desc,device_type) from device_counts),'[]'::jsonb),
    'routes', coalesce((select jsonb_agg(to_jsonb(route_counts) order by total desc,route) from route_counts),'[]'::jsonb),
    'behavior', jsonb_build_object(
      'traffic', coalesce((select jsonb_agg(to_jsonb(traffic_counts) order by views desc,source) from traffic_counts),'[]'::jsonb),
      'engagement', (select to_jsonb(engagement_totals) from engagement_totals),
      'pages', coalesce((select jsonb_agg(to_jsonb(engagement_pages) order by samples desc,route) from engagement_pages),'[]'::jsonb)
    )
  ) into result;
  return jsonb_build_object('client',jsonb_build_object('code',tenant.code,'name',tenant.name),'summary',result);
end $$;

commit;
