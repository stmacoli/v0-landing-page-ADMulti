import test from "node:test"
import assert from "node:assert/strict"
import {
  destinationFor, getAttribution, normalizeRoute, validateClientEvent,
  privacyBlocked, isAutomated,
} from "../lib/analytics/model.ts"

const id = "fd2b084a-865e-4e6e-8fc0-16e9dd8de633"
const session = "fd2b084a-865e-4e6e-8fc0-16e9dd8de634"
const base = { id, kind: "page_view", route: "/links", piece: "adm-001", channel: "nfc", action: null, session: null }
test("QR existing address still opens the institutional home with explicit attribution", () => {
  const url = new URL(destinationFor("adm-001", "qr"), "https://admulti.com.br")
  assert.equal(url.pathname, "/")
  assert.deepEqual(getAttribution(url.searchParams), { piece: "adm-001", channel: "qr" })
})
test("new NFC route opens Links", () => {
  const url = new URL(destinationFor("adm-001", "nfc"), "https://admulti.com.br")
  assert.equal(url.pathname, "/links")
  assert.deepEqual(getAttribution(url.searchParams), { piece: "adm-001", channel: "nfc" })
})
test("both plaque channels redirect straight to Google with no tracking parameters", () => {
  for (const mode of ["qr", "nfc"]) {
    const url = new URL(destinationFor("szr-google-001", mode))
    assert.equal(url.hostname, "search.google.com")
    assert.equal(url.pathname, "/local/writereview")
    assert.deepEqual([...url.searchParams.keys()], ["placeid"])
  }
})
test("attribution cannot register arbitrary pieces or sources", () => {
  assert.equal(getAttribution(new URLSearchParams("am_piece=anything&am_channel=qr")), null)
  assert.equal(getAttribution(new URLSearchParams("am_piece=adm-001&am_channel=email")), null)
})
test("route categories do not include arbitrary personal paths or URL queries", () => {
  assert.equal(normalizeRoute("/links/"), "/links")
  assert.equal(normalizeRoute("/servicos/webs"), "/servicos/webs")
  assert.equal(normalizeRoute("/portfolio/projetos/other"), "/portfolio")
  assert.equal(normalizeRoute("/private/customer-341"), null)
  assert.equal(normalizeRoute("/links?email=x@y.com"), null)
})
test("anonymous page views and voluntarily identified sessions are valid", () => {
  assert.deepEqual(validateClientEvent(base), base)
  assert.deepEqual(validateClientEvent({ ...base, session }), { ...base, session })
})
test("only explicit link actions can be posted", () => {
  assert.ok(validateClientEvent({ ...base, kind: "link_click", action: "whatsapp" }))
  assert.equal(validateClientEvent({ ...base, kind: "link_click", action: "google_review" }), null)
  assert.equal(validateClientEvent({ ...base, kind: "link_click", action: "whatsapp", route: "/" }), null)
  assert.equal(validateClientEvent({ ...base, kind: "page_view", action: "whatsapp" }), null)
})
test("reject identifying and unexpected fields, redirect forgery, invalid attribution", () => {
  for (const item of [
    { ...base, email: "x@y.com" }, { ...base, ip: "127.0.0.1" },
    { ...base, userAgent: "raw" }, { ...base, kind: "redirect_open" },
    { ...base, piece: null, channel: "nfc" }, { ...base, id: "invalid" },
    { ...base, session: "name" }, { ...base, route: "/links?x=y" }, { ...base, channel: "email" },
  ]) assert.equal(validateClientEvent(item), null)
})
test("honors GPC, DNT and explicit opt-out", () => {
  assert.equal(privacyBlocked(new Headers({ "sec-gpc": "1" })), true)
  assert.equal(privacyBlocked(new Headers({ dnt: "1" })), true)
  assert.equal(privacyBlocked(new Headers({ cookie: "unrelated=1; am_analytics=off" })), true)
  assert.equal(privacyBlocked(new Headers({ cookie: "am_analytics=offering" })), false)
  assert.equal(privacyBlocked(new Headers()), false)
})
test("known automated requests and prefetches are excluded", () => {
  assert.equal(isAutomated(new Headers({ "sec-purpose": "prefetch;prerender" })), true)
  assert.equal(isAutomated(new Headers({ "user-agent": "Googlebot/2.1" })), true)
  assert.equal(isAutomated(new Headers({ "user-agent": "Mozilla/5.0 (iPhone) Safari/605.1" })), false)
})
