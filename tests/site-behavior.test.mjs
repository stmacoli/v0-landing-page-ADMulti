import {test} from "node:test"
import assert from "node:assert/strict"
import {normalizeRoute, getAttribution, SITE_ROUTES, TRAFFIC_SOURCES, trafficSource, linkAction, engagementBuckets, validateClientEvent, UNKNOWN} from "../lib/analytics/model.ts"
import {client,parseClientSummary,parseBehavior} from "../lib/analytics/client-model.ts"
import {seoPages} from "../lib/site/seo.ts"
const origin="https://admulti.com.br"
const session="fd2b084a-865e-4e6e-8fc0-16e9dd8de634"
const base={id:"fd2b084a-865e-4e6e-8fc0-16e9dd8de633",kind:"page_view",route:"/servicos/webs",piece:null,channel:"unknown",action:null,session:null,source:"google",visible_seconds:null,scroll_depth:null}
test("approved commercial routes match site pages and exclude privacy and restricted routes",()=>{
  assert.deepEqual(new Set(SITE_ROUTES),new Set([...seoPages.filter(v=>v.path!=="/privacidade").map(v=>v.path),"/portfolio"]))
  for(const p of ["/admin/analytics","/cliente/analytics","/privacidade","/api/analytics/events","/servicos/user-email","/studiozileiderocha/links","/contato?private=x"])assert.equal(normalizeRoute(p),null)
  assert.equal(normalizeRoute("/cases/studio-zileide-rocha"),"/cases/studio-zileide-rocha")
  assert.equal(getAttribution(new URLSearchParams("am_piece=szr-google-001&am_channel=qr")),null)
})
test("traffic classification emits only fixed categories, never arbitrary domains or parameters",()=>{
  for(const [ref,query,expected] of [["https://www.google.com.br/search?q=secret","","google"],["https://l.instagram.com/foo?secret","","instagram"],["https://google.com.evil.example/a","","referral"],["https://google.com/a","utm_source=email-address%40example.com","other_campaign"],["","utm_source=ig&text=private","instagram"],["https://admulti.com.br/servicos","","internal"],["","","direct"]]){
    assert.equal(trafficSource(ref,new URLSearchParams(query),UNKNOWN,origin),expected)
  }
  assert.equal(trafficSource("https://google.com",new URLSearchParams("utm_source=instagram"),{piece:"adm-001",channel:"qr"},origin),"qr")
  assert.ok(TRAFFIC_SOURCES.includes("nfc"))
})
test("commercial destination categories exclude other private, unrelated or spoofed links",()=>{
  const cases=[["https://wa.me/5511994474997?text=private","whatsapp"],["mailto:barreda@admulti.com.br?subject=private","email"],["/contato","contact"],["/cases/studio-zileide-rocha","cases"],["https://studiozileiderocha.com.br/","client_website"],["/servicos/nfc","services"],["/admulti.vcf","save_contact"],["https://wa.me/000","invalid"],["https://wa.me.evil.com/5511994474997","invalid"],["/admin/analytics","invalid"]]
  for(const [url,action] of cases)assert.equal(linkAction(url,null,origin),action==="invalid"?null:action)
})
test("modern events accept detailed routes and bounded samples only with an opted-in session",()=>{
  assert.deepEqual(validateClientEvent(base),base)
  const click={...base,kind:"link_click",action:"email"}
  assert.deepEqual(validateClientEvent(click),click)
  const sample={...base,kind:"engagement",session,visible_seconds:35,scroll_depth:75}
  assert.deepEqual(validateClientEvent(sample),sample)
  for(const v of [{...sample,session:null},{...sample,visible_seconds:36},{...sample,visible_seconds:605},{...sample,scroll_depth:99},{...sample,action:"whatsapp"},{...sample,source:"https://google.com"},{...sample,source:"qr"},{...base,visible_seconds:5},{...base,piece:"szr-google-001",channel:"qr"},{...base,route:"/cliente/analytics"},{...base,referrer:"https://host/path"},{...base,source:"__proto__"}])assert.equal(validateClientEvent(v),null)
})
test("quantization rounds down, caps time and only uses five scroll buckets",()=>{
  assert.deepEqual(engagementBuckets(9999,0.76),{visible_seconds:5,scroll_depth:75})
  assert.deepEqual(engagementBuckets(1000000,1),{visible_seconds:600,scroll_depth:100})
  assert.deepEqual(engagementBuckets(1200,0.23),{visible_seconds:0,scroll_depth:0})
})
test("behavior dashboard verifies routes, source categories, counts and empty samples",()=>{
  const behavior={traffic:[{source:"google",views:2,clicks:1}],engagement:{samples:2,avg_visible_seconds:30,reached_75:1},pages:[{route:"/servicos/webs",samples:2,avg_visible_seconds:30,reached_75:1}]}
  assert.deepEqual(parseBehavior(behavior),behavior)
  assert.ok(parseBehavior({traffic:[],engagement:{samples:0,avg_visible_seconds:null,reached_75:0},pages:[]}))
  for(const v of [{...behavior,traffic:[{source:"https://private.test",views:2,clicks:1}]},{...behavior,engagement:{samples:2,avg_visible_seconds:800,reached_75:3}},{...behavior,pages:[{...behavior.pages[0],route:"/cliente/analytics"}]}])assert.equal(parseBehavior(v),null)
  const summary={totals:{opens:0,views:2,clicks:1,sessions:2,review_opens:0},daily:[],origins:[],actions:[],devices:[],routes:[],behavior}
  assert.deepEqual(parseClientSummary({client,summary}).behavior,behavior)
  assert.equal(parseClientSummary({client:{code:"ADM-0002",name:"Other"},summary}),null)
})
