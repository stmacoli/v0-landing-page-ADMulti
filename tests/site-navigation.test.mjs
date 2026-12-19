import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync, existsSync } from "node:fs"
import { mainNavigation, contactPath, privacyPath, portfolioPath, normalizedPath, isCurrentPage, isActiveSection } from "../lib/site/navigation.ts"
import { studioCase } from "../lib/site/cases.ts"
import { findProduct } from "../lib/catalogo/produtos.ts"

test("commercial navigation is separated from personal portfolio and administrative routes", () => {
  assert.deepEqual(mainNavigation.map(x => x.href), ["/", "/servicos", "/cases", "/sobre"])
  assert.equal(contactPath, "/contato")
  assert.equal(privacyPath, "/privacidade")
  assert.equal(portfolioPath, "/portfolio/")
  assert.ok(mainNavigation.every(x => !x.href.startsWith("/admin") && !x.href.startsWith("/portfolio")))
})

test("active sections match exact paths or descendants, not prefixes of unrelated paths", () => {
  assert.equal(normalizedPath("/cases/"), "/cases")
  assert.ok(isCurrentPage("/servicos/", "/servicos"))
  assert.ok(isActiveSection("/servicos/webs", "/servicos"))
  assert.ok(isActiveSection(studioCase.href, "/cases"))
  assert.ok(!isActiveSection("/cases-extra", "/cases"))
  assert.ok(!isActiveSection("/servicos", "/"))
  assert.ok(!isCurrentPage("/servicos/nfc", "/servicos"))
})

test("commercial pages exist and the web product links to the new client case", () => {
  for (const path of ["/", "/servicos", "/cases", studioCase.href, "/sobre", contactPath, privacyPath]) {
    assert.ok(existsSync(new URL("../app" + (path === "/" ? "" : path) + "/page.tsx", import.meta.url)), path)
  }
  assert.ok(findProduct("webs").resources.some(resource => resource.href === studioCase.href))
  assert.ok(findProduct("analytics").resources.some(resource => resource.href === privacyPath))
  assert.ok(studioCase.technicalHref.startsWith("/portfolio/projetos/"))
  assert.equal(new URL(studioCase.site).hostname, "studiozileiderocha.com.br")
})

test("legacy homepage anchors and portfolio compatibility remain intact", async () => {
  for (const [file, anchor] of [["services","servicos"],["projects","projetos"],["about","sobre"],["contact","contato"],["features","como-trabalhamos"]]) {
    const source = readFileSync(new URL("../components/landing/" + file + ".tsx", import.meta.url), "utf8")
    assert.ok(source.includes('id="' + anchor + '"'), anchor)
  }
  const config = (await import("../next.config.mjs")).default
  assert.ok((await config.redirects()).some(rule => rule.source === "/projetos/:path*" && rule.destination === "/portfolio/projetos/:path*"))
  assert.ok((await config.rewrites()).some(rule => rule.source === "/portfolio/:path*"))
})

test("metrics preferences link has its existing control target", () => {
  const notice = readFileSync(new URL("../app/privacidade/page.tsx", import.meta.url), "utf8")
  const client = readFileSync(new URL("../components/analytics/analytics-client.tsx", import.meta.url), "utf8")
  assert.ok(notice.includes('href="#preferencias-de-metricas"'))
  assert.ok(client.includes('id="preferencias-de-metricas"'))
})
