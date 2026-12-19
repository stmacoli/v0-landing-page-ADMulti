import "server-only"
import { cookies } from "next/headers"
import { isSummary, type Filters, type DashboardSummary } from "./dashboard-model"

export const COOKIE = "__Host-admulti-dashboard"
export function dashboardConfig() {
  const raw = process.env.ADMULTI_ANALYTICS_SUPABASE_URL
  const key = process.env.ADMULTI_DASHBOARD_PUBLISHABLE_KEY
  if (process.env.ADMULTI_DASHBOARD_ENABLED !== "true" || !raw || !key || !key.startsWith("sb_publishable_")) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co") || url.pathname !== "/" || url.search || url.hash || url.username || url.password) return null
    return { url: url.origin, key }
  } catch { return null }
}
export async function dashboardToken() {
  return (await cookies()).get(COOKIE)?.value ?? null
}
export async function getSummary(token: string, filters: Filters): Promise<{ data: DashboardSummary | null; denied: boolean }> {
  const cfg = dashboardConfig()
  if (!cfg || token.length > 3500 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return { data: null, denied: true }
  try {
    const r = await fetch(cfg.url + "/rest/v1/rpc/admulti_analytics_summary", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
      headers: { apikey: cfg.key, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ p_days: filters.days, p_piece: filters.piece, p_channel: filters.channel }),
    })
    if (!r.ok) return { data: null, denied: r.status === 401 || r.status === 403 }
    const data: unknown = await r.json()
    return { data: isSummary(data) ? data : null, denied: false }
  } catch { return { data: null, denied: false } }
}

export async function signIn(email: string, password: string) {
  const cfg = dashboardConfig()
  if (!cfg) return null
  try {
    const r = await fetch(cfg.url + "/auth/v1/token?grant_type=password", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
      headers: { apikey: cfg.key, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
    if (!r.ok) return null
    const data = await r.json() as { access_token?: string; expires_in?: number }
    if (!data.access_token || typeof data.expires_in !== "number" || data.expires_in <= 0) return null
    const allowed = await getSummary(data.access_token, { days: 7, piece: "all", channel: "all" })
    if (!allowed.data) return null
    return { token: data.access_token, maxAge: Math.floor(Math.min(data.expires_in, 1800)) }
  } catch { return null }
}
export async function signOut(token: string | null) {
  const cfg = dashboardConfig()
  if (!cfg || !token) return
  try { await fetch(cfg.url + "/auth/v1/logout?scope=local", {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(3000),
    headers: { apikey: cfg.key, Authorization: "Bearer " + token },
  }) } catch { /* always clear the local cookie */ }
}
