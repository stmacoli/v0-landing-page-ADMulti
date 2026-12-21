import { after } from "next/server"
import { validId, safeHref, publicHeaders } from "@/lib/links-public/render.mjs"
import { privacyBlocked, isAutomated } from "@/lib/analytics/model"

export const dynamic = "force-dynamic"
async function pieceRpc(name:string,body:Record<string,unknown>){
 const key=process.env.ADMULTI_LINKS_PUBLISHABLE_KEY
 const raw=process.env.ADMULTI_LINKS_SUPABASE_URL
 if(!raw||!key?.startsWith("sb_publishable_"))throw Error("Unavailable")
 const u=new URL(raw)
 if(u.protocol!=="https:"||!u.hostname.endsWith(".supabase.co")||u.pathname!=="/"||u.search||u.hash||u.username||u.password)throw Error("Unavailable")
 const res=await fetch(u.origin+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(5000)})
 if(!res.ok)throw Error("Unavailable")
 return res.json()
}
type RouteContext={params:Promise<{piece:string;channel:string}>}
async function visit(req:Request,ctx:RouteContext){
 const {piece,channel}=await ctx.params
 const reply=(status:number,message:string)=>new Response(req.method==="HEAD"?null:message,{status,headers:{...publicHeaders,"Content-Type":"text/plain; charset=utf-8"}})
 if(!validId(piece)||!["n","q"].includes(channel))return reply(404,"Peça não encontrada.")
 let destination:string|null
 try{const value=await pieceRpc("admulti_pieces_get",{p_piece:piece,p_channel:channel});if(value===null)return reply(404,"Peça não encontrada ou desativada.");destination=safeHref(value);if(!destination)throw Error("Invalid destination")}catch{return reply(503,"Serviço temporariamente indisponível.")}
 const token=process.env.ADMULTI_LINKS_METRICS_TOKEN
 if(req.method==="GET"&&process.env.VERCEL_ENV==="production"&&token&&/^[a-f0-9]{64}$/.test(token)&&!privacyBlocked(req.headers)&&!isAutomated(req.headers)){
  after(async()=>{try{await pieceRpc("admulti_pieces_count",{p_token:token,p_piece:piece,p_channel:channel})}catch{console.warn("[admulti-pieces] metric unavailable")}})
 }
 return new Response(null,{status:307,headers:{...publicHeaders,Location:destination}})
}
export const GET=visit
export const HEAD=visit
