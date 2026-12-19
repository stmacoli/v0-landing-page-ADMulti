import "server-only"
import { cookies } from "next/headers"
import { dashboardConfig } from "./dashboard-server"
import { CLIENT_COOKIE, type SignInResult } from "./dashboard-session"
import { client, parseClientSummary, type ClientFilters, type ClientSummary } from "./client-model"

export async function clientToken() {
  return (await cookies()).get(CLIENT_COOKIE)?.value ?? null
}

type Result = { data:ClientSummary|null; denied:boolean }
export async function getClientSummary(token:string,filters:ClientFilters):Promise<Result> {
  const cfg=dashboardConfig()
  if(!cfg)return {data:null,denied:false}
  if(token.length>3500||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token))return {data:null,denied:true}
  try {
    const rpc=process.env.ADMULTI_ANALYTICS_ENVIRONMENT==="production"?"admulti_analytics_client_summary_live":"admulti_analytics_client_summary_preview"
    const r=await fetch(cfg.url+"/rest/v1/rpc/"+rpc,{method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000),headers:{apikey:cfg.key,Authorization:"Bearer "+token,"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({p_code:client.code,p_days:filters.days,p_piece:filters.piece,p_channel:filters.channel})})
    if(!r.ok){console.warn("[admulti-client] summary HTTP status",r.status);return {data:null,denied:r.status===401||r.status===403}}
    const data=parseClientSummary(await r.json())
    if(!data)console.warn("[admulti-client] summary rejected")
    return {data,denied:false}
  }catch{console.warn("[admulti-client] summary unavailable");return {data:null,denied:false}}
}
export async function signInClient(email:string,password:string):Promise<SignInResult> {
  const cfg=dashboardConfig()
  if(!cfg)return {ok:false,reason:"unavailable"}
  try{
    const r=await fetch(cfg.url+"/auth/v1/token?grant_type=password",{method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000),headers:{apikey:cfg.key,"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({email,password})})
    if(!r.ok)return {ok:false,reason:r.status===400||r.status===401?"credentials":"unavailable"}
    const token=await r.json() as {access_token?:string;expires_in?:number}
    if(typeof token.access_token!=="string"||typeof token.expires_in!=="number"||token.expires_in<=0)return {ok:false,reason:"unavailable"}
    const result=await getClientSummary(token.access_token,{days:7,piece:"all",channel:"all"})
    // Authorization is established by the database membership check, not the email or UI filter.
    if(!result.data)return {ok:false,reason:result.denied?"permission":"unavailable"}
    return {ok:true,token:token.access_token,maxAge:Math.floor(Math.min(token.expires_in,1800))}
  }catch{return {ok:false,reason:"unavailable"}}
}
