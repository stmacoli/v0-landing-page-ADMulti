import {test} from "node:test"
import assert from "node:assert/strict"
import {client,clientFilters,parseClientSummary} from "../lib/analytics/client-model.ts"
import {CLIENT_COOKIE,COOKIE,handleDashboardSession} from "../lib/analytics/dashboard-session.ts"
import config from "../next.config.mjs"
const summary={totals:{opens:2,views:1,clicks:1,sessions:1,review_opens:0},daily:[],origins:[{piece:"adm-001",channel:"nfc",opens:2,views:0,clicks:0}],actions:[{action:"whatsapp",total:1}],devices:[],routes:[]}
test("client filter allows internal card but ignores external piece and identity",()=>{
  assert.deepEqual(clientFilters({days:"7",piece:"adm-001",channel:"qr"}),{days:7,piece:"adm-001",channel:"qr"})
  assert.deepEqual(clientFilters({days:"99",piece:"szr-google-001",channel:"other",client:"ADM-0002"}),{days:30,piece:"all",channel:"all"})
})
test("client summary accepts exact identity and rejects another company's metrics",()=>{
  const data={client,summary}
  for(const v of [data,JSON.stringify(data),[{admulti_analytics_client_summary_live:data}]])assert.deepEqual(parseClientSummary(v),data)
  assert.equal(parseClientSummary({client:{code:"ADM-0002",name:"Studio"},summary}),null)
  assert.equal(parseClientSummary({client,summary:{...summary,origins:[{...summary.origins[0],piece:"szr-google-001"}]}}),null)
  assert.equal(parseClientSummary({client,summary:{...summary,totals:{...summary.totals,opens:-1}}}),null)
  assert.equal(parseClientSummary(summary),null)
})
const post=(body,origin="https://test.example")=>new Request("https://test.example/cliente/analytics/session",{method:"POST",headers:{origin,"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams(body)})
test("client sign-in creates separate protected cookie and fixed redirect",async()=>{
  const deps={signIn:async()=>({ok:true,token:"test.header.signature",maxAge:1800}),token:async()=>null,signOut:async()=>{}}
  const r=await handleDashboardSession(post({email:"test@example.com",password:"fixture",redirect:"/admin/analytics"}),deps,"client")
  assert.equal(r.status,303);assert.equal(r.headers.get("location"),"/cliente/analytics")
  assert.equal(r.headers.get("set-cookie"),CLIENT_COOKIE+"=test.header.signature; Path=/; Max-Age=1800; HttpOnly; Secure; SameSite=Lax")
  assert.notEqual(CLIENT_COOKIE,COOKIE)
})
test("client logout only clears client cookie and foreign-origin requests never sign in",async()=>{
  let signed=false;let revoked=false
  const deps={signIn:async()=>{signed=true;return {ok:false,reason:"permission"}},token:async()=>"test.header.signature",signOut:async t=>{revoked=t==="test.header.signature"}}
  const denied=await handleDashboardSession(post({email:"x@y.com",password:"fixture"},"https://evil.example"),deps,"client")
  assert.equal(denied.status,403);assert.equal(signed,false)
  const wrong=await handleDashboardSession(post({email:"x@y.com",password:"fixture"}),deps,"client")
  assert.equal(wrong.headers.get("location"),"/cliente/analytics?error=permission");assert.equal(wrong.headers.get("set-cookie"),null)
  const out=await handleDashboardSession(post({intent:"logout"}),deps,"client")
  assert.ok(revoked);assert.equal(out.headers.get("set-cookie"),CLIENT_COOKIE+"=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax")
})
test("client portal has private caching and indexing headers matching admin",async()=>{
  const headers=await config.headers()
  const a=headers.find(v=>v.source==="/admin/:path*")
  const c=headers.find(v=>v.source==="/cliente/:path*")
  assert.deepEqual(c.headers,a.headers)
})
