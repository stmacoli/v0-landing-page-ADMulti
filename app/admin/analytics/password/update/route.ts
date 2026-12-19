import { dashboardConfig, signIn, COOKIE } from "@/lib/analytics/dashboard-server"
export const dynamic = "force-dynamic"
function go(status:string,clear=false) {
  const headers=new Headers({Location:"/admin/analytics/password?status="+status,"Cache-Control":"private, no-store","X-Robots-Tag":"noindex"})
  if(clear) headers.set("Set-Cookie",COOKIE+"=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax")
  return new Response(null,{status:303,headers})
}
export async function POST(request:Request) {
  if(process.env.ADMULTI_ANALYTICS_ENVIRONMENT==="production") return new Response(null,{status:404})
  try {
    const origin=new URL(request.headers.get("origin")??"")
    if(origin.protocol!=="https:" || origin.host!==(request.headers.get("host")??new URL(request.url).host)) return new Response(null,{status:403})
    if(!(request.headers.get("content-type")??"").startsWith("application/x-www-form-urlencoded") || Number(request.headers.get("content-length")??0)>4096) return new Response(null,{status:400})
    const form=new URLSearchParams(await request.text())
    const email=form.get("email")?.trim(), current=form.get("current"), next=form.get("next")
    if(!email || email.length>254 || !current || current.length>256 || !next || next.length<14 || new TextEncoder().encode(next).length>72 || next===current || next!==form.get("confirm") || new Set(next).size<7 || /^(123456|password|senha|qwerty)/i.test(next)) return go("invalid")
    const cfg=dashboardConfig()
    if(!cfg) return go("unavailable")
    // The existing, unexpired authorized administrator must reauthenticate.
    const session=await signIn(email,current,"preview")
    if(!session.ok) return go("credentials")
    const headers={apikey:cfg.key,Authorization:"Bearer "+session.token,"Content-Type":"application/json"}
    const changed=await fetch(cfg.url+"/auth/v1/user",{method:"PUT",headers,body:JSON.stringify({password:next}),cache:"no-store",signal:AbortSignal.timeout(8000)})
    if(!changed.ok) return go("unavailable")
    const revoked=await fetch(cfg.url+"/auth/v1/logout?scope=global",{method:"POST",headers,cache:"no-store",signal:AbortSignal.timeout(8000)})
    if(!revoked.ok) return go("unavailable",true)
    console.info("[admulti-dashboard] password changed and prior sessions revoked")
    return go("ok",true)
  } catch { return go("unavailable") }
}
