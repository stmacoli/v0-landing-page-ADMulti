import "server-only"
import type { AnalyticsEvent } from "./model"

function credentials(): { url: string; key: string } | null {
  if (process.env.ADMULTI_ANALYTICS_ENABLED !== "true") return null
  const raw = process.env.ADMULTI_ANALYTICS_SUPABASE_URL
  const key = process.env.ADMULTI_ANALYTICS_INGEST_TOKEN
  if (!raw || !key || !/^[0-9a-f]{64}$/.test(key)) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co") || url.pathname !== "/" || url.search || url.hash || url.username || url.password) return null
    return { url: url.origin, key }
  } catch {
    return null
  }
}

export function analyticsEnabled(): boolean {
  return credentials() !== null
}

function device(headers: Headers): "mobile" | "desktop" | "tablet" | "unknown" {
  const ua = headers.get("user-agent") || ""
  if (!ua) return "unknown"
  if (/ipad|tablet|android(?!.*mobile)/i.test(ua)) return "tablet"
  return /mobile|iphone|ipod|android/i.test(ua) ? "mobile" : "desktop"
}

function country(headers: Headers): string | null {
  const value = headers.get("x-vercel-ip-country") || ""
  return /^[A-Z]{2}$/.test(value) ? value : null
}

export async function persistEvent(event: AnalyticsEvent, headers: Headers): Promise<boolean> {
  const config = credentials()
  if (!config) return false
  // Store only coarse information, never an IP address, full user-agent or referrer URL.
  const row = {
    id: event.id,
    kind: event.kind,
    route: event.route,
    piece: event.piece,
    channel: event.channel,
    action: event.action,
    session_id: event.session,
    device_type: device(headers),
    country: country(headers),
    ...(event.source ? { source: event.source, visible_seconds: event.visible_seconds ?? null, scroll_depth: event.scroll_depth ?? null } : {}),
  }
  try {
    const response = await fetch(config.url + "/functions/v1/" + (process.env.ADMULTI_ANALYTICS_ENVIRONMENT === "production" ? "admulti-ingest-production" : "admulti-ingest"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admulti-ingest-token": config.key,
      },
      body: JSON.stringify(row),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) console.error("[admulti-analytics] write failed", response.status)
    return response.ok
  } catch {
    console.error("[admulti-analytics] write unavailable")
    return false
  }
}
