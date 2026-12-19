import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {SEARCH_CONSOLE_PROPERTY,SEARCH_CONSOLE_SCOPE,searchConfig,searchRange,parseSearchData,parseSearchRows} from "../lib/analytics/search-console-model.ts"
import {loadSearchData} from "../lib/analytics/search-console-api.ts"
const cfg={audience:"//iam.googleapis.com/projects/123456789012/locations/global/workloadIdentityPools/admulti-vercel/providers/admulti-prod",serviceAccount:"admulti-gsc@admulti-analytics.iam.gserviceaccount.com"}
const env={ADMULTI_GSC_WIF_AUDIENCE:cfg.audience,ADMULTI_GSC_SERVICE_ACCOUNT:cfg.serviceAccount}
const now=new Date("2026-12-19T06:30:00Z") // Dec 18 in California; no partial current day.
const row={clicks:2,impressions:20,ctr:.1,position:4.5}
const responses=[{rows:[row]},{rows:[{...row,keys:["admulti"]}]},{rows:[{...row,keys:["https://admulti.com.br/"]}]},{rows:[{...row,keys:["DESKTOP"]}]},{rows:[{...row,keys:["2026-12-17"]}]}]
test("Search Console property, identity and config remain restricted",()=>{
  assert.equal(SEARCH_CONSOLE_PROPERTY,"https://admulti.com.br/")
  assert.deepEqual(searchConfig(env),cfg);assert.equal(searchConfig({}),null)
  assert.equal(searchConfig({...env,ADMULTI_GSC_WIF_AUDIENCE:"https://evil.example/"}),null)
  assert.equal(searchConfig({...env,ADMULTI_GSC_SERVICE_ACCOUNT:"other@admulti-analytics.iam.gserviceaccount.com"}),null)
})
test("period uses Pacific calendar and excludes current partial day",()=>{
  assert.deepEqual(searchRange(7,now),{startDate:"2026-12-11",endDate:"2026-12-17"})
  assert.equal(searchRange(30,now).startDate,"2026-11-18")
})
test("empty results never fabricate zero impressions or unknown rankings",()=>{
  const d=parseSearchData(searchRange(7,now),[{},{},{},{},{}]);assert.ok(d);assert.equal(d.totals,null);assert.deepEqual(d.daily,[])
})
test("validates dimensions, date range and metric data; totals are independent",()=>{
  const d=parseSearchData(searchRange(7,now),responses);assert.deepEqual(d.totals,row);assert.equal(d.queries[0].key,"admulti")
  assert.equal(parseSearchRows({rows:[{...row,ctr:2}]},false,1),null)
  assert.equal(parseSearchRows({rows:[{...row,clicks:-1}]},false,1),null)
  assert.equal(parseSearchRows({rows:[{...row,keys:["x","y"]}]},true,10),null)
  assert.equal(parseSearchData(searchRange(7,now),[...responses.slice(0,4),{rows:[{...row,keys:["2026-12-19"]}]}]),null)
})
test("uses fixed HTTPS endpoints, read-only impersonation, finalized aggregate queries and no persistent HTTP cache",async()=>{
  const calls=[]
  const req=async(url,init)=>{const body=JSON.parse(init.body);calls.push({url,init,body});const result=calls.length===1?{access_token:"temp-wif"}:calls.length===2?{accessToken:"temp-readonly"}:responses[calls.length-3];return Response.json(result)}
  const d=await loadSearchData(cfg,"test.oidc.token",7,req,now)
  assert.deepEqual(d.totals,row);assert.equal(calls.length,7)
  assert.equal(calls[0].url,"https://sts.googleapis.com/v1/token");assert.equal(calls[0].body.subjectToken,"test.oidc.token")
  assert.deepEqual(calls[1].body,{scope:[SEARCH_CONSOLE_SCOPE],lifetime:"600s"})
  assert.equal(calls[1].init.headers.Authorization,"Bearer temp-wif")
  for(const c of calls.slice(2)){
    assert.equal(c.url,"https://www.googleapis.com/webmasters/v3/sites/"+encodeURIComponent(SEARCH_CONSOLE_PROPERTY)+"/searchAnalytics/query")
    assert.equal(c.body.dataState,"final");assert.equal(c.body.type,"web");assert.equal(c.init.headers.Authorization,"Bearer temp-readonly")
    assert.equal(c.body.startDate,"2026-12-11")
  }
  assert.ok(calls.every(c=>c.init.cache==="no-store"&&c.init.redirect==="error"))
})
test("failures reject rather than present fake results, and error bodies are not leaked",async()=>{
  const req=async()=>new Response("private error body",{status:403})
  await assert.rejects(loadSearchData(cfg,"test.oidc.token",7,req,now),{message:"Google API request failed: 403"})
})
test("Google fetch follows the verified client summary and production-only gate",()=>{
  const page=readFileSync(new URL("../app/cliente/analytics/page.tsx",import.meta.url),"utf8")
  assert.ok(page.indexOf("if(!data)return")<page.indexOf("await getSearchConsole(response.data!"))
  const server=readFileSync(new URL("../lib/analytics/search-console-server.ts",import.meta.url),"utf8")
  assert.match(server,/import "server-only"/);assert.match(server,/clientCode!==SEARCH_CONSOLE_CLIENT/);assert.match(server,/VERCEL_ENV!=="production"/)
})
