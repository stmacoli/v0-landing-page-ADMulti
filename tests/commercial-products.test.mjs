import test from "node:test"
import assert from "node:assert/strict"
import { products, findProduct, productPath, productWhatsApp } from "../lib/catalogo/produtos.ts"

test("exactly five unique products, each on its own stable route", () => {
  assert.deepEqual(products.map(p => p.slug), ["webs", "links", "nfc", "analytics", "support"])
  assert.equal(new Set(products.map(p => productPath(p.slug))).size, 5)
  assert.equal(findProduct("invalid"), undefined)
  assert.equal(productPath("links"), "/servicos/links")
})
test("every product uses the confirmed professional WhatsApp number and its own message", () => {
  for (const product of products) {
    const url = new URL(productWhatsApp(product))
    assert.equal(url.origin, "https://wa.me")
    assert.equal(url.pathname, "/5511994474997")
    assert.ok(url.searchParams.get("text").includes(product.name))
    assert.ok(product.availability && product.benefits.length === 3)
  }
})
test("NFC remains in validation, Analytics is honest, and existing paths are kept", () => {
  const nfc = findProduct("nfc")
  assert.equal(nfc.status, "Em validação")
  assert.equal(nfc.cta, "Tenho interesse")
  assert.ok(nfc.resources.some(r => r.href === "/servicos/presenca-digital/cartoes-nfc"))
  assert.ok(findProduct("links").resources.some(r => r.href === "/links"))
  assert.match(findProduct("analytics").availability, /ainda estão em definição/)
  for (const product of products) {
    assert.ok(product.related.every(slug => slug !== product.slug && findProduct(slug)))
    assert.ok(product.resources.every(resource => resource.href.startsWith("/") && !resource.href.startsWith("//")))
  }
})
