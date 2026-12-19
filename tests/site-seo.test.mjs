import test from "node:test"
import assert from "node:assert/strict"
import { seoPages, metadataFor, sitemapUrls, siteOrigin, socialImage, homeStructuredData, breadcrumb, serializeJsonLd } from "../lib/site/seo.ts"
import { products, productPath } from "../lib/catalogo/produtos.ts"
import { categoria, solucoes } from "../lib/catalogo/presenca-digital.ts"

test("all public commercial pages have unique title, description and canonical URL", () => {
  assert.equal(seoPages.length, 22)
  assert.equal(new Set(seoPages.map(p => p.path)).size, seoPages.length)
  assert.equal(new Set(seoPages.map(p => p.title)).size, seoPages.length)
  assert.equal(new Set(seoPages.map(p => p.description)).size, seoPages.length)
  for (const p of seoPages) {
    const meta = metadataFor(p.path)
    const expected = siteOrigin + p.path
    assert.equal(meta.alternates.canonical, expected)
    assert.equal(meta.openGraph.url, expected)
    assert.equal(meta.openGraph.images[0].url, socialImage.url)
    assert.equal(meta.twitter.card, "summary_large_image")
  }
  for (const product of products) assert.ok(metadataFor(productPath(product.slug)).title)
  for (const solution of solucoes) assert.ok(metadataFor(categoria.href + "/" + solution.slug).title)
})
test("sitemap only contains curated public indexable URLs", () => {
  const urls = sitemapUrls()
  assert.equal(urls.length, 21)
  assert.ok(urls.every(u => new URL(u).origin === siteOrigin && !new URL(u).search))
  for (const p of ["/admin/analytics", "/links", "/c/adm-001", "/api/analytics/events", "/portfolio/"]) assert.ok(!urls.includes(siteOrigin + p))
  assert.deepEqual(metadataFor("/links").robots, { index: false, follow: true })
  assert.equal(metadataFor("/servicos/links").robots, undefined)
})
test("structured data has real organization details and no invented review or pricing data", () => {
  const [org, website] = homeStructuredData["@graph"]
  assert.equal(org["@type"], "Organization")
  assert.equal(org.contactPoint.telephone, "+55 11 99447-4997")
  assert.equal(website.publisher["@id"], org["@id"])
  assert.equal(website.url, siteOrigin + "/")
  for (const prop of ["address", "aggregateRating", "review", "priceRange", "offers"]) assert.ok(!(prop in org))
})
test("breadcrumbs use official absolute URLs and JSON-LD safely escapes tag openings", () => {
  const b = breadcrumb([{name:"Início",path:"/"},{name:"Produtos",path:"/servicos"}])
  assert.deepEqual(b.itemListElement.map(x=>x.position), [1,2])
  assert.equal(b.itemListElement[1].item, siteOrigin + "/servicos")
  const serialized = serializeJsonLd({ input: "</script><script>" })
  assert.ok(!serialized.includes("<"))
  assert.equal(JSON.parse(serialized).input, "</script><script>")
})
