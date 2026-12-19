import "server-only"
import type { AnalyticsEvent } from "./model"

function credentials(): { url: string; key: string } | null {
  if (process.env.ADMULTI_ANALYTICS_ENABLED !== "true") return null
  const raw = process.env.ADMULTI_ANALYTICS_SUPABASE_URL
  const key = process.env.ADMULTI_ANALYTICS_SUPABASE_SECRET_KEY || process.env.ADMULTI_ANALYTICS_SUPABASE_SERVICE_ROLE_KEY
  if (!raw || !key || (!key.startsWith("sb_secret_") && !key.startsWith("eyJ"))) return null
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
  }
  try {
    const response = await fetch(config.url + "/rest/v1/admulti_analytics_events?on_conflict=id", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: config.key,
        ...(config.key.startsWith("eyJ") ? { Authorization: "Bearer " + config.key } : {}),
        Prefer: "resolution=ignore-duplicates,return=minimal",
      },
      body: JSON.stringify(row),
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    })
    if (!response.ok) console.error("[admulti-analytics] write failed", response.status)
    return response.ok
  } catch {
    console.error("[admulti-analytics] write unavailable")
    return false
  }
}
