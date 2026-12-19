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

function validate(v: unknown): Record<string, unknown> | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null
  const r = v as Record<string, unknown>
  const keys = ["id", "kind", "route", "piece", "channel", "action", "session_id", "device_type", "country"]
  if (Object.keys(r).length !== keys.length || Object.keys(r).some(k => !keys.includes(k))) return null
  if (!validUuid(r.id) || !["qr", "nfc", "unknown"].includes(String(r.channel))) return null
  if (r.piece !== null && !["adm-001", "szr-google-001"].includes(String(r.piece))) return null
  if (r.piece === null && r.channel !== "unknown") return null
  if (r.session_id !== null && !validUuid(r.session_id)) return null
  if (!["mobile", "desktop", "tablet", "unknown"].includes(String(r.device_type))) return null
  if (r.country !== null && (typeof r.country !== "string" || !/^[A-Z]{2}$/.test(r.country))) return null
  if (r.kind === "redirect_open") {
    if (r.session_id !== null || r.piece === null) return null
    const expected = r.channel === "unknown" ? "/studiozileiderocha/links" : "/c/" + r.piece + "/" + r.channel
    const legacy = r.piece === "adm-001" && r.channel === "qr" && r.route === "/c/adm-001"
    if (!legacy && r.route !== expected) return null
    if (r.channel === "unknown" && r.piece !== "szr-google-001") return null
    if (r.action !== (r.piece === "szr-google-001" ? "google_review" : null)) return null
  } else if (r.kind === "page_view") {
    if (r.action !== null || !["/", "/links", "/servicos", "/portfolio"].includes(String(r.route))) return null
  } else if (r.kind === "link_click") {
    if (r.route !== "/links" || !["whatsapp", "services", "portfolio", "save_contact", "home"].includes(String(r.action))) return null
  } else return null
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
