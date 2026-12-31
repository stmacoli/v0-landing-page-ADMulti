// Google Search Console returns aggregated search performance, not visitor identity.
// The pilot is deliberately pinned to this client/property. Never derive it from URL params.
export const SEARCH_CONSOLE_PROPERTY = "https://admulti.com.br/"
export const SEARCH_CONSOLE_CLIENT = "ADM-0001"
export const SEARCH_CONSOLE_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly"
export type SearchPeriod = 7|30|90
export type SearchMetrics = {clicks:number;impressions:number;ctr:number;position:number}
export type SearchRow = SearchMetrics & {key:string}
export type SearchData = {startDate:string;endDate:string;totals:SearchMetrics|null;queries:SearchRow[];pages:SearchRow[];devices:SearchRow[];daily:SearchRow[]}
export type SearchState = {status:"not-configured"|"not-production"|"unavailable"} | {status:"connected";data:SearchData}
export type SearchConfig = {audience:string;serviceAccount:string}
const object=(v:unknown):Record<string,unknown>|null=>v!==null&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:null
const count=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0
const finite=(v:unknown):v is number=>typeof v==="number"&&Number.isFinite(v)&&v>=0
export function searchConfig(env:Record<string,string|undefined>):SearchConfig|null {
  const audience=env.ADMULTI_GSC_WIF_AUDIENCE,serviceAccount=env.ADMULTI_GSC_SERVICE_ACCOUNT
  if(!audience||!serviceAccount||!/^\/\/iam\.googleapis\.com\/projects\/\d{6,16}\/locations\/global\/workloadIdentityPools\/[a-z0-9-]{4,32}\/providers\/[a-z0-9-]{4,32}$/.test(audience)||!/^admulti-gsc@[a-z][a-z0-9-]{4,29}\.iam\.gserviceaccount\.com$/.test(serviceAccount))return null
  return {audience,serviceAccount}
}
export function searchRange(days:SearchPeriod, now=new Date()){
  // Google Search Console uses Pacific calendar dates; request completed calendar days only.
  const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now)
  const n=(type:string)=>Number(p.find(v=>v.type===type)?.value)
  const today=Date.UTC(n("year"),n("month")-1,n("day"))
  const date=(offset:number)=>new Date(today-offset*86400000).toISOString().slice(0,10)
  return {startDate:date(days),endDate:date(1)}
}
function metric(v:unknown):SearchMetrics|null {
  const r=object(v)
  if(!r||!count(r.clicks)||!count(r.impressions)||r.clicks>r.impressions||!finite(r.ctr)||r.ctr>1||!finite(r.position))return null
  return {clicks:r.clicks,impressions:r.impressions,ctr:r.ctr,position:r.position}
}
export function parseSearchRows(body:unknown,dimension:boolean,limit:number):SearchRow[]|null {
  const r=object(body)
  if(!r)return null
  // The API may omit `rows` when there are no finalized observations.
  if(r.rows===undefined)return []
  if(!Array.isArray(r.rows)||r.rows.length>limit)return null
  const out:SearchRow[]=[];const seen=new Set<string>()
  for(const value of r.rows){
    const m=metric(value),row=object(value)
    if(!m||!row)return null
    const keys=row.keys
    if(dimension&&(!Array.isArray(keys)||keys.length!==1||typeof keys[0]!=="string"||!keys[0]||keys[0].length>4096))return null
    if(!dimension&&keys!==undefined&&(!Array.isArray(keys)||keys.length!==0))return null
    const key=dimension?(keys as string[])[0]:""
    if(seen.has(key))return null
    seen.add(key);out.push({...m,key})
  }
  return out
}
export function parseSearchData(range:{startDate:string;endDate:string},results:unknown[]):SearchData|null {
  if(results.length!==5)return null
  const [total,queries,pages,devices,daily]=results.map((r,i)=>parseSearchRows(r,i!==0,[1,10,10,3,90][i]))
  if(!total||!queries||!pages||!devices||!daily)return null
  if(!daily.every(v=>/^\d{4}-\d{2}-\d{2}$/.test(v.key)&&v.key>=range.startDate&&v.key<=range.endDate))return null
  if(!devices.every(r=>["DESKTOP","MOBILE","TABLET"].includes(r.key)))return null
  // No query/page links: they are untrusted strings rendered as text only.
  const totals=total[0]??null
  return {...range,totals:totals?{clicks:totals.clicks,impressions:totals.impressions,ctr:totals.ctr,position:totals.position}:null,queries,pages,devices,daily:daily.sort((a,b)=>a.key.localeCompare(b.key))}
}
