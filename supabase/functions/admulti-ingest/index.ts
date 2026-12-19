// Deploy with a SHA-256 digest of the dedicated ingestion secret substituted.
// Never embed the secret itself. This function authenticates its own callers.
const EXPECTED_HASH = "__INGEST_TOKEN_SHA256__"
const ENVIRONMENT: string = "__INGEST_ENVIRONMENT__"
const MAX_BYTES = 2048
const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } })
const validUuid = (v: unknown) => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v)

async function authorized(request: Request): Promise<boolean> {
  const token = request.headers.get("x-admulti-ingest-token") || ""
  if (!/^[0-9a-f]{64}$/.test(token) || !/^[0-9a-f]{64}$/.test(EXPECTED_HASH)) return false
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)))
  const actual = Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("")
  let difference = 0
  for (let i = 0; i < 64; i++) difference |= actual.charCodeAt(i) ^ EXPECTED_HASH.charCodeAt(i)
  return difference === 0
}

const SITE_ROUTES = ["/", "/links", "/servicos", "/portfolio", "/servicos/webs", "/servicos/links", "/servicos/nfc", "/servicos/analytics", "/servicos/support", "/servicos/presenca-digital", "/servicos/presenca-digital/google", "/servicos/presenca-digital/sites", "/servicos/presenca-digital/dominios-e-hospedagem", "/servicos/presenca-digital/email-profissional", "/servicos/presenca-digital/seo-local", "/servicos/presenca-digital/cartoes-nfc", "/servicos/presenca-digital/plaquetas-nfc", "/servicos/presenca-digital/chaveiros-nfc", "/cases", "/cases/studio-zileide-rocha", "/sobre", "/contato"]
const SITE_ACTIONS = ["whatsapp", "services", "portfolio", "save_contact", "home", "email", "contact", "cases", "client_website"]
const SOURCES = ["direct", "internal", "google", "instagram", "facebook", "linkedin", "other_search", "other_campaign", "referral", "qr", "nfc"]

function validate(v: unknown): Record<string, unknown> | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null
  const r = v as Record<string, unknown>
  const base = ["id", "kind", "route", "piece", "channel", "action", "session_id", "device_type", "country"]
  const extra = ["source","visible_seconds","scroll_depth"]
  const modern = extra.some(k=>Object.prototype.hasOwnProperty.call(r,k))
  const keys = modern ? [...base,...extra] : base
  if (Object.keys(r).length !== keys.length || Object.keys(r).some(k => !keys.includes(k))) return null
  if (!validUuid(r.id) || !["qr", "nfc", "unknown"].includes(String(r.channel))) return null
  if (r.piece !== null && !["adm-001", "szr-google-001"].includes(String(r.piece))) return null
  if (r.piece === null && r.channel !== "unknown") return null
  if (r.session_id !== null && !validUuid(r.session_id)) return null
  if (!["mobile", "desktop", "tablet", "unknown"].includes(String(r.device_type))) return null
  if (r.country !== null && (typeof r.country !== "string" || !/^[A-Z]{2}$/.test(r.country))) return null
  if (r.kind === "redirect_open") {
    if (modern || r.session_id !== null || r.piece === null) return null
    const expected = r.channel === "unknown" ? "/studiozileiderocha/links" : "/c/" + r.piece + "/" + r.channel
    const legacy = r.piece === "adm-001" && r.channel === "qr" && r.route === "/c/adm-001"
    if (!legacy && r.route !== expected) return null
    if (r.channel === "unknown" && r.piece !== "szr-google-001") return null
    if (r.action !== (r.piece === "szr-google-001" ? "google_review" : null)) return null
  } else {
    if (r.piece !== null && r.piece !== "adm-001") return null
    const routes=modern?SITE_ROUTES:["/","/links","/servicos","/portfolio"]
    if (typeof r.route!=="string" || !routes.includes(r.route)) return null
    if (modern && (typeof r.source!=="string" || !SOURCES.includes(r.source) ||
      ((r.source==="nfc"||r.source==="qr")&&(r.piece!=="adm-001"||r.source!==r.channel)) ||
      (r.piece==="adm-001"&&r.channel!=="unknown"&&r.source!==r.channel))) return null
    if (r.kind === "page_view") {
      if (r.action !== null) return null
    } else if (r.kind === "link_click") {
      if (typeof r.action!=="string" || !(modern?SITE_ACTIONS:["whatsapp","services","portfolio","save_contact","home"]).includes(r.action) || (!modern && r.route!=="/links")) return null
    } else if (r.kind === "engagement") {
      if (!modern || r.action!==null || !validUuid(r.session_id) || typeof r.visible_seconds!=="number" || !Number.isInteger(r.visible_seconds) || r.visible_seconds<0 || r.visible_seconds>600 || r.visible_seconds%5!==0 || typeof r.scroll_depth!=="number" || ![0,25,50,75,100].includes(r.scroll_depth)) return null
    } else return null
    if (modern && r.kind!=="engagement" && (r.visible_seconds!==null||r.scroll_depth!==null)) return null
  }
  return Object.fromEntries(keys.map(key => [key, r[key]]))
}

Deno.serve(async (request: Request) => {
  if (ENVIRONMENT !== "preview" && ENVIRONMENT !== "production") return reply(503)
  if (request.method !== "POST") return reply(405)
  if (!(await authorized(request))) return reply(401)
  if (!(request.headers.get("content-type") || "").startsWith("application/json")) return reply(415)
  if (Number(request.headers.get("content-length") || "0") > MAX_BYTES || !request.body) return reply(413)
  try {
    const reader = request.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    try {
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > MAX_BYTES) { await reader.cancel(); return reply(413) }
        chunks.push(value)
      }
    } finally { reader.releaseLock() }
    const bytes = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
    const row = validate(JSON.parse(new TextDecoder().decode(bytes)))
    if (!row) return reply(400)
    const url = Deno.env.get("SUPABASE_URL")
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}")
    const key = keys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
    if (!url || !key) return reply(503)
    const result = await fetch(url + "/rest/v1/admulti_analytics_events?on_conflict=id", {
      method: "POST",
      headers: {
        "Content-Type": "application/json", apikey: key,
        ...(key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}),
        Prefer: "resolution=ignore-duplicates,return=minimal",
      },
      body: JSON.stringify({ ...row, environment: ENVIRONMENT }),
      signal: AbortSignal.timeout(2000),
    })
    if (!result.ok) { console.error("analytics write failed", result.status); return reply(503) }
    return reply(204)
  } catch { return reply(400) }
})
