import test from "node:test"
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { stripTypeScriptTypes } from "node:module"

test("Edge gateway authenticates and forwards only allowed events", async () => {
  const token = "a".repeat(64)
  const hash = createHash("sha256").update(token).digest("hex")
  const code = (await readFile(new URL("../supabase/functions/admulti-ingest/index.ts", import.meta.url), "utf8")).replace("__INGEST_TOKEN_SHA256__", hash).replace("__INGEST_ENVIRONMENT__", "production")
  let handler
  const originalFetch = globalThis.fetch
  const originalDeno = globalThis.Deno
  const writes = []
  globalThis.Deno = { serve: fn => { handler = fn }, env: { get: k => ({ SUPABASE_URL: "https://test.supabase.co", SUPABASE_SECRET_KEYS: JSON.stringify({ default: "sb_secret_fake_test_only" }) })[k] } }
  globalThis.fetch = async (url, options) => { writes.push({url, ...options}); return new Response(null, { status: 201 }) }
  try {
    await import("data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(code)).toString("base64"))
    const valid = { id: "fd2b084a-865e-4e6e-8fc0-16e9dd8de633", kind: "redirect_open", route: "/c/adm-001/nfc", piece: "adm-001", channel: "nfc", action: null, session_id: null, device_type: "mobile", country: "BR" }
    const request = (body, secret = token) => new Request("https://test.supabase.co/functions/v1/admulti-ingest", { method: "POST", headers: { "content-type": "application/json", "x-admulti-ingest-token": secret }, body: JSON.stringify(body) })
    assert.equal((await handler(request(valid, "b".repeat(64)))).status, 401)
    assert.equal((await handler(request({ ...valid, ip: "127.0.0.1" }))).status, 400)
    assert.equal((await handler(request({ ...valid, route: "/unlisted" }))).status, 400)
    assert.equal((await handler(request({ ...valid, route: "x".repeat(3000) }))).status, 413)
    assert.equal(writes.length, 0)
    assert.equal((await handler(request(valid))).status, 204)
    assert.equal(writes.length, 1)
    assert.equal(writes[0].url, "https://test.supabase.co/rest/v1/admulti_analytics_events?on_conflict=id")
    assert.deepEqual(JSON.parse(writes[0].body), {...valid,environment:"production"})
    assert.equal(writes[0].headers["x-admulti-ingest-token"], undefined)
    const modern={...valid,kind:"page_view",route:"/servicos/webs",piece:null,channel:"unknown",source:"google",visible_seconds:null,scroll_depth:null}
    const sample={...modern,kind:"engagement",session_id:"fd2b084a-865e-4e6e-8fc0-16e9dd8de634",visible_seconds:30,scroll_depth:75}
    const click={...modern,kind:"link_click",action:"email"}
    for(const event of [modern,sample,click]) {
      assert.equal((await handler(request(event))).status,204)
      assert.deepEqual(JSON.parse(writes.at(-1).body),{...event,environment:"production"})
    }
    for(const event of [{...sample,session_id:null},{...sample,visible_seconds:1000},{...sample,scroll_depth:44},{...sample,source:"nfc"},{...modern,piece:"szr-google-001",channel:"qr",source:"qr"},{...modern,route:"/admin/analytics"},{...modern,source:"http://private.example"},{...modern,referrer:"private"}]) {
      assert.equal((await handler(request(event))).status,400)
    }
    assert.equal(writes.length,4)
  } finally { globalThis.fetch = originalFetch; globalThis.Deno = originalDeno }
})
