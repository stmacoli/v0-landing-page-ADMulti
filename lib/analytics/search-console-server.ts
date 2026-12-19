import "server-only"
import { headers } from "next/headers"
import { SEARCH_CONSOLE_CLIENT,searchConfig,searchRange,type SearchState,type SearchPeriod } from "./search-console-model"
import { loadSearchData } from "./search-console-api"

// Only aggregate results in bounded per-instance memory, never credentials or user cookies.
// The portal must establish verified membership before calling this function.
const cache=new Map<SearchPeriod,{key:string;expires:number;promise:Promise<SearchState>}>()
export async function getSearchConsole(clientCode:string,days:SearchPeriod):Promise<SearchState>{
  if(clientCode!==SEARCH_CONSOLE_CLIENT)return {status:"not-configured"}
  if(process.env.ADMULTI_ANALYTICS_ENVIRONMENT!=="production"||process.env.VERCEL_ENV!=="production")return {status:"not-production"}
  const config=searchConfig(process.env)
  if(!config)return {status:"not-configured"}
  // Vercel injects its short-lived workload token in this request header. Google validates
  // signature, audience, issuer and the exact production subject before granting impersonation.
  // Never accept tokens from browser parameters or cookies.
  const oidc=(await headers()).get("x-vercel-oidc-token")
  if(!oidc||oidc.length>16384||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(oidc))return {status:"unavailable"}
  const key=config.audience+"|"+config.serviceAccount+"|"+searchRange(days).endDate
  const existing=cache.get(days)
  if(existing&&existing.key===key&&existing.expires>Date.now())return existing.promise
  const promise:Promise<SearchState>=loadSearchData(config,oidc,days).then(data=>({status:"connected" as const,data})).catch(()=>{
    // Do not leak tokens, query terms or response bodies into production logs.
    console.warn("[admulti-search-console] temporary integration failure")
    return {status:"unavailable" as const}
  })
  const entry={key,expires:Date.now()+15*60_000,promise}
  cache.set(days,entry)
  void promise.then(result=>{if(result.status!=="connected"&&cache.get(days)===entry)entry.expires=Date.now()+30_000})
  return promise
}
