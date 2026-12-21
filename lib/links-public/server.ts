import "server-only"
import { privacyBlocked, isAutomated } from "@/lib/analytics/model"
import { parsePublishedPage } from "./render.mjs"

function config() {
 const raw=process.env.ADMULTI_ANALYTICS_SUPABASE_URL
 const key=process.env.ADMULTI_DASHBOARD_PUBLISHABLE_KEY
 if(!raw||!key||!key.startsWith("sb_publishable_"))return null
 try{const u=new URL(raw);if(u.protocol!=="https:"||!u.hostname.endsWith(".supabase.co")||u.pathname!=="/"||u.search||u.hash||u.username||u.password)return null;return {url:u.origin,key}}catch{return null}
}
type PublicLink={id:string;label:string;href:string;tracked:boolean}
export type PublicPage={id:string;slug:string;title:string;description:string;format:"page"|"redirect";theme:string;links:PublicLink[];sections:{id:string;title:string;text:string}[]}
async function rpc(name:string,body:Record<string,unknown>){
 const c=config();if(!c)throw Error("Links unavailable")
 const res=await fetch(c.url+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:c.key,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(5000)})
 if(!res.ok)throw Error("Links unavailable")
 return res.json()
}
export async function getPublished(slug:string):Promise<PublicPage|null>{
 const v=await rpc("admulti_links_get",{p_slug:slug})
 if(v===null)return null
 const page=parsePublishedPage(v,slug) as PublicPage|null
 if(!page)throw Error("Invalid published page")
 return page
}
export async function countPublished(pageId:string,destination:string,headers:Headers){
 const token=process.env.ADMULTI_LINKS_METRICS_TOKEN
 if(process.env.ADMULTI_ANALYTICS_ENVIRONMENT!=="production"||!token||!/^[a-f0-9]{64}$/.test(token)||privacyBlocked(headers)||isAutomated(headers))return
 try{await rpc("admulti_links_count",{p_token:token,p_page:pageId,p_destination:destination})}catch{console.warn("[admulti-links] metric unavailable")}
}
