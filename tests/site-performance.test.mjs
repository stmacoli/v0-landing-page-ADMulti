import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8")

test("case media ships four lightweight WebP widths and preserves intrinsic aspect ratio", () => {
  const image = read("components/landing/studio-case-image.tsx")
  for (const width of [480, 768, 1200, 1600]) {
    const buffer = readFileSync(new URL("../public/case-media/studio-zileide-rocha/home-v1-" + width + ".webp", import.meta.url))
    assert.equal(buffer.toString("ascii", 0, 4), "RIFF")
    assert.equal(buffer.toString("ascii", 8, 12), "WEBP")
    assert.ok(buffer.length < 65 * 1024, "image exceeds 65 KiB budget")
  }
  assert.match(image, /srcSet=\{srcSet\}/)
  assert.match(image, /sizes=\{detail \? detailSizes : listingSizes\}/)
  assert.match(image, /width=\{1910\}/)
  assert.match(image, /height=\{943\}/)
  assert.match(image, /loading=\{detail \? "eager" : "lazy"\}/)
  assert.match(image, /fetchPriority=\{detail \? "high" : "auto"\}/)
  assert.match(read("components/landing/projects.tsx"), /<StudioCaseImage className=/)
  assert.match(read("app/cases/studio-zileide-rocha/page.tsx"), /<StudioCaseImage detail /)
})

test("versioned case media caching does not weaken private admin caching", async () => {
  const config = (await import("../next.config.mjs")).default
  const headers = await config.headers()
  const assets = headers.find(r => r.source === "/case-media/:path*")
  assert.match(assets.headers.find(h => h.key === "Cache-Control").value, /immutable/)
  const admin = headers.find(r => r.source === "/admin/:path*")
  assert.match(admin.headers.find(h => h.key === "Cache-Control").value, /private, no-store/)
})

test("keyboard skip target, mobile navigation and dark-section focus styles remain explicit", () => {
  const shell = read("components/landing/site-shell.tsx")
  assert.match(shell, /href="#conteudo"/)
  assert.match(shell, /id="conteudo" tabIndex=\{-1\}/)
  const header = read("components/landing/header.tsx")
  assert.match(header, /aria-expanded=\{open\}/)
  assert.match(header, /aria-controls="menu-mobile"/)
  assert.match(header, /event.key === "Escape"/)
  assert.match(read("app/globals.css"), /\.focus-on-dark :focus-visible \{ outline-color: #FFFFFF; \}/)
  assert.match(read("components/landing/footer.tsx"), /focus-on-dark/)
  assert.match(read("components/landing/contact.tsx"), /focus-on-dark/)
  assert.match(read("components/landing/hero.tsx"), /href="#contato"[^>]*>Ver opções de contato<\/a>/)
})
