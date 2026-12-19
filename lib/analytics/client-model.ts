import { SITE_ROUTES, TRAFFIC_SOURCES, type TrafficSource } from "./model.ts"
import { filtersFrom, parseDashboardSummary, type DashboardSummary, type Filters } from "./dashboard-model.ts"

// The first portal is pinned to the internal pilot. When onboarding additional companies,
// select from authorized memberships; never trust arbitrary URL parameters.
export const client = { code: "ADM-0001", name: "ADMulti" } as const
export const clientPieces = { all:"Todas as origens", "adm-001":"Cartão ADMulti · 001", unattributed:"Sem atribuição" } as const
export type ClientFilters = Omit<Filters,"piece"> & {piece:keyof typeof clientPieces}
export type Engagement = {samples:number;avg_visible_seconds:number|null;reached_75:number}
export type Behavior = {
  traffic: {source:TrafficSource|"unclassified";views:number;clicks:number}[]
  engagement: Engagement
  pages: (Engagement & {route:string})[]
}
export type ClientSummary = {client:{code:string;name:string}; summary:DashboardSummary; behavior?:Behavior}
const count=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0
const row=(v:unknown):Record<string,unknown>|null=>v!==null&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:null
function engagement(v:unknown):v is Engagement {
  const r=row(v)
  return !!r&&count(r.samples)&&count(r.reached_75)&&r.reached_75<=r.samples&&
    (r.samples===0?r.avg_visible_seconds===null:count(r.avg_visible_seconds)&&r.avg_visible_seconds<=600)
}
export function parseBehavior(v:unknown):Behavior|null {
  const r=row(v)
  if(!r||!engagement(r.engagement)||!Array.isArray(r.traffic)||!Array.isArray(r.pages))return null
  if(!r.traffic.every(v=>{const x=row(v);return !!x&&(x.source==="unclassified"||TRAFFIC_SOURCES.some(s=>s===x.source))&&count(x.views)&&count(x.clicks)}))return null
  if(!r.pages.every(v=>engagement(v)&&SITE_ROUTES.some(s=>s===(v as Engagement & {route:string}).route)))return null
  return r as Behavior
}

export function clientFilters(query: Record<string,string|string[]|undefined>): ClientFilters {
  const f=filtersFrom(query)
  return {...f,piece:f.piece==="adm-001"||f.piece==="unattributed"?f.piece:"all"}
}

export function parseClientSummary(input:unknown): ClientSummary|null {
  let v=input
  for(let depth=0;depth<5;depth++) {
    if(typeof v==="string") {
      if(v.length>1_000_000)return null
      try{v=JSON.parse(v)}catch{return null}
      continue
    }
    if(Array.isArray(v)) {if(v.length!==1)return null;v=v[0];continue}
    if(!v||typeof v!=="object")return null
    const x=v as Record<string,unknown>
    if("client" in x&&"summary" in x) {
      const identity=x.client
      if(!identity||typeof identity!=="object")return null
      const c=identity as Record<string,unknown>
      if(c.code!==client.code||c.name!==client.name)return null
      const summary=parseDashboardSummary(x.summary)
      // Defense in depth: never render foreign identifiers even if the server returns an invalid body.
      if(!summary||summary.origins.some(o=>o.piece!=="adm-001"&&o.piece!=="unattributed"))return null
      const detail=row(x.summary)
      if(detail&&"behavior" in detail){
        const behavior=parseBehavior(detail.behavior)
        if(!behavior)return null
        return {client,summary,behavior}
      }
      return {client,summary}
    }
    const keys=["admulti_analytics_client_summary_live","admulti_analytics_client_summary_preview","result","data"].filter(k=>Object.prototype.hasOwnProperty.call(x,k))
    if(keys.length!==1)return null
    v=x[keys[0]]
  }
  return null
}
