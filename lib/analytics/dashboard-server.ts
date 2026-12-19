import "server-only"
import { cookies } from "next/headers"
import { parseDashboardSummary, type Filters, type DashboardSummary } from "./dashboard-model"

import { COOKIE, type SignInResult } from "./dashboard-session"
export { COOKIE }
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
type SummaryResult = { data: DashboardSummary | null; denied: boolean; authorized: boolean }
export async function getSummary(token: string, filters: Filters, scope: "preview" | "production" = process.env.ADMULTI_ANALYTICS_ENVIRONMENT === "production" ? "production" : "preview"): Promise<SummaryResult> {
  const cfg = dashboardConfig()
  if (!cfg || token.length > 3500 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return { data: null, denied: true, authorized: false }
  try {
    const r = await fetch(cfg.url + "/rest/v1/rpc/" + (scope === "production" ? "admulti_analytics_summary_live" : "admulti_analytics_summary"), {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { apikey: cfg.key, Authorization: "Bearer " + token, "Content-Type": "application/json", Accept:"application/json" },
      body: JSON.stringify({ p_days: filters.days, p_piece: filters.piece, p_channel: filters.channel }),
    })
    if (r.status !== 200) {
      console.warn("[admulti-dashboard] summary HTTP status", r.status)
      return { data: null, denied: r.status === 401 || r.status === 403, authorized: false }
    }
    // The RPC itself checks auth.uid() and the unexpired admin registry.
    // HTTP 200 from that RPC proves authorization, independently of display parsing.
    // Never substitute invented data or allow unauthorized results.
    const payload: unknown = await r.json()
    const data = parseDashboardSummary(payload)
    if (!data) console.warn("[admulti-dashboard] summary format unrecognized", Array.isArray(payload) ? "array" : typeof payload)
    return { data, denied: false, authorized: true }
  } catch { console.warn("[admulti-dashboard] summary request unavailable"); return { data: null, denied: false, authorized: false } }
}

export async function signIn(email: string, password: string, scope?: "preview" | "production"): Promise<SignInResult> {
  const cfg = dashboardConfig()
  if (!cfg) return {ok:false, reason:"unavailable"}
  try {
    const r = await fetch(cfg.url + "/auth/v1/token?grant_type=password", {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { apikey: cfg.key, "Content-Type": "application/json", Accept:"application/json" },
      body: JSON.stringify({ email, password }),
    })
    if (!r.ok) {
      console.warn("[admulti-dashboard] auth HTTP status",r.status)
      return {ok:false, reason:r.status===400 || r.status===401 ? "credentials" : "unavailable"}
    }
    const data = await r.json() as { access_token?: string; expires_in?: number }
    if (typeof data.access_token !== "string" || typeof data.expires_in !== "number" || data.expires_in <= 0) return {ok:false, reason:"unavailable"}
    const allowed = await getSummary(data.access_token, { days: 7, piece: "all", channel: "all" }, scope)
    if (!allowed.authorized) return {ok:false,reason:allowed.denied ? "permission" : "unavailable"}
    console.info("[admulti-dashboard] login authorized")
    return { ok:true,token: data.access_token, maxAge: Math.floor(Math.min(data.expires_in, 1800)) }
  } catch { console.warn("[admulti-dashboard] auth request unavailable"); return {ok:false,reason:"unavailable"} }
}
export async function signOut(token: string | null) {
  const cfg = dashboardConfig()
  if (!cfg || !token) return
  try { await fetch(cfg.url + "/auth/v1/logout?scope=local", {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(3000),
    headers: { apikey: cfg.key, Authorization: "Bearer " + token },
  }) } catch { /* always clear the local cookie */ }
}
