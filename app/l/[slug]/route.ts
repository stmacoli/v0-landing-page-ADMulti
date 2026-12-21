import { after } from "next/server"
import { getPublished, countPublished } from "@/lib/links-public/server"
import { validSlug, safeHref, renderPublishedPage, publicHeaders } from "@/lib/links-public/render.mjs"
export const dynamic="force-dynamic"
type Context={params:Promise<{slug:string}>}
async function serve(request:Request,{params}:Context,head:boolean){
 const {slug}=await params;if(!validSlug(slug))return new Response(null,{status:404,headers:publicHeaders})
 try{
  const page=await getPublished(slug)
  if(!page)return new Response(head?null:"Link não encontrado ou desativado.",{status:404,headers:publicHeaders})
  if(page.format==="redirect"){
   const l=page.links[0],dest=safeHref(l.href);if(!dest)return new Response(null,{status:404,headers:publicHeaders})
   if(!head&&l.tracked){const headers=new Headers(request.headers);after(()=>countPublished(page.id,l.id,headers))}
   return new Response(null,{status:307,headers:{...publicHeaders,Location:dest}})
  }
  if(!head){const headers=new Headers(request.headers);after(()=>countPublished(page.id,"",headers))}
  return new Response(head?null:renderPublishedPage(page),{headers:{...publicHeaders,"Content-Type":"text/html; charset=utf-8"}})
 }catch{return new Response(head?null:"Serviço temporariamente indisponível.",{status:503,headers:publicHeaders})}
}
export function GET(r:Request,c:Context){return serve(r,c,false)}
export function HEAD(r:Request,c:Context){return serve(r,c,true)}
