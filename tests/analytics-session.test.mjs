import { test } from "node:test"
import assert from "node:assert/strict"
import { COOKIE,handleDashboardSession } from "../lib/analytics/dashboard-session.ts"
const base="https://preview.example"
const post=(fields,origin=base)=>new Request(base+"/admin/analytics/session",{method:"POST",headers:{origin,"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams(fields)})
const mockToken="test.header.signature"
test("valid login returns a real 303 with a browser-compatible session cookie",async()=>{
  const res=await handleDashboardSession(post({email:"test@example.com",password:"test-fixture"}),{
    signIn:async()=>({ok:true,token:mockToken,maxAge:1800}),signOut:async()=>{},token:async()=>null
  })
  assert.equal(res.status,303)
  assert.equal(res.headers.get("location"),"/admin/analytics")
  const cookie=res.headers.get("set-cookie")
  assert.equal(cookie,COOKIE+"="+mockToken+"; Path=/; Max-Age=1800; HttpOnly; Secure; SameSite=Lax")
  assert.equal(res.headers.get("cache-control"),"private, no-store")
})
test("invalid credentials and cross-origin requests never set cookies",async()=>{
  let calls=0
  const deps={signIn:async()=>{calls++;return {ok:false,reason:"credentials"}},signOut:async()=>{},token:async()=>null}
  const body={email:"test@example.com",password:"invalid"}
  const denied=await handleDashboardSession(post(body,"https://evil.example"),deps)
  assert.equal(denied.status,403);assert.equal(calls,0);assert.equal(denied.headers.has("set-cookie"),false)
  const wrong=await handleDashboardSession(post(body),deps)
  assert.equal(wrong.headers.get("location"),"/admin/analytics?error=credentials")
  assert.equal(wrong.headers.has("set-cookie"),false)
})
test("logout revokes session server-side and clears cookie",async()=>{
  let revoked=false
  const res=await handleDashboardSession(post({intent:"logout"}),{signIn:async()=>{throw Error("unexpected")},signOut:async token=>{revoked=token===mockToken},token:async()=>mockToken})
  assert.ok(revoked);assert.equal(res.status,303);assert.match(res.headers.get("set-cookie"),/Max-Age=0/)
})

test("oversized form without a Content-Length is rejected before authentication",async()=>{
  let called=false
  const req=post({email:"test@example.com",password:"x".repeat(4096)})
  assert.equal(req.headers.get("content-length"),null)
  const res=await handleDashboardSession(req,{signIn:async()=>{called=true;throw Error("unexpected")},signOut:async()=>{},token:async()=>null})
  assert.equal(res.status,400);assert.equal(called,false)
  assert.equal(res.headers.has("set-cookie"),false)
})
test("unsupported form MIME type is rejected",async()=>{
  const req=new Request(base+"/admin/analytics/session",{method:"POST",headers:{origin:base,"content-type":"application/x-www-form-urlencoded-invalid"},body:"email=test@example.com&password=test"})
  const res=await handleDashboardSession(req,{signIn:async()=>{throw Error("unexpected")},signOut:async()=>{},token:async()=>null})
  assert.equal(res.status,400)
})
