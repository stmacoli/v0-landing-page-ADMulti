import { isAutomated, privacyBlocked, validateClientEvent } from "@/lib/analytics/model"
import { analyticsEnabled, persistEvent } from "@/lib/analytics/storage"

const MAX_BYTES = 2048
const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } })

async function readBoundedJson(request: Request): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") || "0")
  if (declared > MAX_BYTES || !request.body) throw new Error("invalid body")
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BYTES) {
        await reader.cancel()
        throw new Error("body too large")
      }
      chunks.push(value)
    }
    const bytes = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
    return JSON.parse(new TextDecoder().decode(bytes))
  } finally { reader.releaseLock() }
}

export async function POST(request: Request): Promise<Response> {
  if (!analyticsEnabled()) return reply(503)
  const origin = request.headers.get("origin")
  const site = request.headers.get("sec-fetch-site")
  if (origin !== new URL(request.url).origin || (site && site !== "same-origin")) return reply(403)
  if (privacyBlocked(request.headers) || isAutomated(request.headers)) return reply(204)
  if (!(request.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) return reply(415)
  try {
    const event = validateClientEvent(await readBoundedJson(request))
    if (!event) return reply(400)
    return reply(await persistEvent(event, request.headers) ? 204 : 503)
  } catch {
    return reply(400)
  }
}
