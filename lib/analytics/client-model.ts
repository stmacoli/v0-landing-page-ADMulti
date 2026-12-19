import { filtersFrom, parseDashboardSummary, type DashboardSummary, type Filters } from "./dashboard-model.ts"

// The first portal is pinned to the internal pilot. When onboarding additional companies,
// select from authorized memberships; never trust arbitrary URL parameters.
export const client = { code: "ADM-0001", name: "ADMulti" } as const
export const clientPieces = { all:"Todas as origens", "adm-001":"Cartão ADMulti · 001", unattributed:"Sem atribuição" } as const
export type ClientFilters = Omit<Filters,"piece"> & {piece:keyof typeof clientPieces}
export type ClientSummary = {client:{code:string;name:string}; summary:DashboardSummary}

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
      return {client,summary}
    }
    const keys=["admulti_analytics_client_summary_live","admulti_analytics_client_summary_preview","result","data"].filter(k=>Object.prototype.hasOwnProperty.call(x,k))
    if(keys.length!==1)return null
    v=x[keys[0]]
  }
  return null
}
