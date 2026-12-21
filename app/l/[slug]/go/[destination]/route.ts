import { after } from "next/server"
import { getPublished, countPublished } from "@/lib/links-public/server"
import { validSlug, validId, safeHref, publicHeaders } from "@/lib/links-public/render.mjs"
export const dynamic="force-dynamic"
type Context={params:Promise<{slug:string;destination:string}>}
async function serve(request:Request,{params}:Context,head:boolean){
 const {slug,destination}=await params;if(!validSlug(slug)||!validId(destination))return new Response(null,{status:404,headers:publicHeaders})
 try{
  const page=await getPublished(slug)
  const link=page?.links.find(l=>l.id===destination&&l.tracked);const href=link?safeHref(link.href):null
  if(!page||!link||!href)return new Response(null,{status:404,headers:publicHeaders})
  if(!head){const headers=new Headers(request.headers);after(()=>countPublished(page.id,link.id,headers))}
  return new Response(null,{status:307,headers:{...publicHeaders,Location:href}})
 }catch{return new Response(null,{status:503,headers:publicHeaders})}
}
export function GET(r:Request,c:Context){return serve(r,c,false)}
export function HEAD(r:Request,c:Context){return serve(r,c,true)}
