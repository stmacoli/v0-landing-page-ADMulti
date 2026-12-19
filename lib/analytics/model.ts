// Shared allowlists. These are public-facing piece identifiers, not credentials.
export const PIECES = ["adm-001", "szr-google-001"] as const
export type Piece = (typeof PIECES)[number]
export type Channel = "qr" | "nfc" | "unknown"
export const SITE_ROUTES = ["/", "/links", "/servicos", "/portfolio", "/servicos/webs", "/servicos/links", "/servicos/nfc", "/servicos/analytics", "/servicos/support", "/servicos/presenca-digital", "/servicos/presenca-digital/google", "/servicos/presenca-digital/sites", "/servicos/presenca-digital/dominios-e-hospedagem", "/servicos/presenca-digital/email-profissional", "/servicos/presenca-digital/seo-local", "/servicos/presenca-digital/cartoes-nfc", "/servicos/presenca-digital/plaquetas-nfc", "/servicos/presenca-digital/chaveiros-nfc", "/cases", "/cases/studio-zileide-rocha", "/sobre", "/contato"] as const
export type Route = (typeof SITE_ROUTES)[number]
export const SITE_ACTIONS = ["whatsapp", "services", "portfolio", "save_contact", "home", "email", "contact", "cases", "client_website"] as const
export type Action = (typeof SITE_ACTIONS)[number]
export const TRAFFIC_SOURCES = ["direct", "internal", "google", "instagram", "facebook", "linkedin", "other_search", "other_campaign", "referral", "qr", "nfc"] as const
export type TrafficSource = (typeof TRAFFIC_SOURCES)[number]
export type BehavioralFields = { source?: TrafficSource; visible_seconds?: number | null; scroll_depth?: number | null }

export type Attribution = { piece: Piece | null; channel: Channel }
export type ClientEvent = Attribution & BehavioralFields & {
  id: string
  kind: "page_view" | "link_click" | "engagement"
  route: Route
  action: Action | null
  session: string | null
}
export type AnalyticsEvent = Attribution & BehavioralFields & {
  id: string
  kind: "redirect_open" | "page_view" | "link_click" | "engagement"
  route: string
  action: Action | "google_review" | null
  session: string | null
}
export const UNKNOWN: Attribution = { piece: null, channel: "unknown" }
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const legacyActions = ["whatsapp", "services", "portfolio", "save_contact", "home"] as const
const legacyRoutes = ["/", "/links", "/servicos", "/portfolio"] as const
const googleReview = "https://search.google.com/local/writereview?placeid=ChIJgc_Xjwj5zpQRbJmZTe5wmxA"

export function isPiece(value: unknown): value is Piece {
  return typeof value === "string" && PIECES.some(piece => piece === value)
}

export function isChannel(value: unknown): value is Channel {
  return value === "qr" || value === "nfc" || value === "unknown"
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value)
}

export function getAttribution(params: URLSearchParams): Attribution | null {
  const piece = params.get("am_piece")
  const channel = params.get("am_channel")
  return piece === "adm-001" && (channel === "qr" || channel === "nfc") ? { piece, channel } : null
}

// Only declared sections are recorded; never arbitrary URL paths or query strings.
export function normalizeRoute(path: string): Route | null {
  const clean = path.replace(/\/+$/, "") || "/"
  if (SITE_ROUTES.some(route => route === clean)) return clean as Route
  if (clean === "/portfolio" || clean.startsWith("/portfolio/")) return "/portfolio"
  return null
}

export function isAction(value: unknown): value is Action {
  return SITE_ACTIONS.some(action => action === value)
}

// Source is the requested address; it does not prove a physical NFC tap or QR scan.
export function destinationFor(piece: Piece, channel: "qr" | "nfc"): string {
  if (piece === "szr-google-001") return googleReview
  const destination = channel === "qr" ? "/" : "/links"
  const params = new URLSearchParams({ am_piece: piece, am_channel: channel })
  return destination + "?" + params.toString()
}

export function isSource(value: unknown): value is TrafficSource {
  return TRAFFIC_SOURCES.some(source => source === value)
}
export function isEngagement(seconds:unknown, depth:unknown): boolean {
  return typeof seconds === "number" && Number.isInteger(seconds) && seconds >= 0 && seconds <= 600 && seconds % 5 === 0 &&
    typeof depth === "number" && [0,25,50,75,100].includes(depth)
}

// On-device classification only. Never return the referrer URL, search term, campaign or arbitrary domain.
export function trafficSource(referrer:string, params:URLSearchParams, attribution:Attribution, ownOrigin:string):TrafficSource {
  if (attribution.piece === "adm-001" && attribution.channel !== "unknown") return attribution.channel
  const utm = (params.get("utm_source") ?? "").trim().toLowerCase()
  const known:Record<string,TrafficSource> = { google:"google",instagram:"instagram",ig:"instagram",facebook:"facebook",fb:"facebook",linkedin:"linkedin",bing:"other_search",duckduckgo:"other_search"}
  if (Object.prototype.hasOwnProperty.call(known,utm)) return known[utm]
  if (utm) return "other_campaign"
  if (!referrer) return "direct"
  try {
    const u = new URL(referrer)
    if (u.protocol !== "https:" && u.protocol !== "http:") return "referral"
    if (u.origin === ownOrigin || ["admulti.com.br","www.admulti.com.br"].includes(u.hostname)) return "internal"
    const domain = (base:string) => u.hostname === base || u.hostname.endsWith("."+base)
    if (domain("google.com") || domain("google.com.br")) return "google"
    if (domain("instagram.com")) return "instagram"
    if (domain("facebook.com") || domain("fb.com")) return "facebook"
    if (domain("linkedin.com")) return "linkedin"
    if (domain("bing.com") || domain("duckduckgo.com") || domain("yahoo.com") || domain("search.yahoo.com")) return "other_search"
    return "referral"
  } catch { return "referral" }
}

// Inspect destinations locally; emit only fixed action names. No href, anchor text, subject or message is transmitted.
export function linkAction(href:string, explicit:string|null, origin:string):Action|null {
  if (isAction(explicit)) return explicit
  try {
    const u = new URL(href,origin)
    if (u.protocol === "mailto:" && u.pathname.toLowerCase() === "barreda@admulti.com.br") return "email"
    if (u.protocol === "https:" && u.hostname === "wa.me" && u.pathname.replace(/\/$/,"") === "/5511994474997") return "whatsapp"
    if (u.protocol === "https:" && ["studiozileiderocha.com.br","www.studiozileiderocha.com.br"].includes(u.hostname)) return "client_website"
    if (u.origin !== origin) return null
    const path = u.pathname.replace(/\/+$/,"") || "/"
    if (path === "/contato") return "contact"
    if (path === "/admulti.vcf") return "save_contact"
    if (path === "/portfolio" || path.startsWith("/portfolio/")) return "portfolio"
    if (path === "/cases" || path === "/cases/studio-zileide-rocha") return "cases"
    if ((path === "/" && u.hash === "#servicos") || (path.startsWith("/servicos") && normalizeRoute(path))) return "services"
  } catch { /* unrecognized destinations */ }
  return null
}

export function engagementBuckets(elapsedMs:number, scrollFraction:number) {
  return { visible_seconds: Math.min(600, Math.max(0,Math.floor(elapsedMs/5000)*5)),
    scroll_depth: Math.max(0,Math.min(100,Math.floor(scrollFraction*4)*25)) }
}

export function validateClientEvent(value: unknown): ClientEvent | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const v = value as Record<string, unknown>
  const base = ["id", "kind", "route", "piece", "channel", "action", "session"]
  const extra = ["source","visible_seconds","scroll_depth"]
  const modern = extra.some(k => Object.prototype.hasOwnProperty.call(v,k))
  const fields = modern ? [...base,...extra] : base
  if (Object.keys(v).length !== fields.length || Object.keys(v).some(key => !fields.includes(key))) return null
  if (!isUuid(v.id) || (v.kind !== "page_view" && v.kind !== "link_click" && v.kind !== "engagement")) return null
  if (!(modern ? SITE_ROUTES : legacyRoutes).some(route => route === v.route)) return null
  if (v.piece !== null && v.piece !== "adm-001") return null
  if (!isChannel(v.channel) || (v.piece === null && v.channel !== "unknown")) return null
  if (v.session !== null && !isUuid(v.session)) return null
  if (v.kind === "page_view" && v.action !== null) return null
  if (v.kind === "link_click" && (!isAction(v.action) || (!modern && (v.route !== "/links" || !legacyActions.some(a=>a===v.action))))) return null
  if (modern && (!isSource(v.source) || ((v.source === "qr" || v.source === "nfc") && (v.piece !== "adm-001" || v.source !== v.channel)) || (v.piece === "adm-001" && v.channel !== "unknown" && v.source !== v.channel) || (v.kind !== "engagement" && (v.visible_seconds !== null || v.scroll_depth !== null)))) return null
  if (v.kind === "engagement" && (!modern || v.action !== null || !isUuid(v.session) || !isEngagement(v.visible_seconds,v.scroll_depth))) return null
  return {
    id: v.id, kind: v.kind, route: v.route as Route,
    piece: v.piece as Piece | null, channel: v.channel,
    action: v.action as Action | null, session: v.session as string | null,
    ...(modern ? {source:v.source as TrafficSource,visible_seconds:v.visible_seconds as number|null,scroll_depth:v.scroll_depth as number|null}:{}),
  }
}

export function privacyBlocked(headers: Headers): boolean {
  const optedOut = (headers.get("cookie") || "").split(";").some(part => part.trim() === "am_analytics=off")
  return optedOut || headers.get("dnt") === "1" || headers.get("sec-gpc") === "1"
}

export function isAutomated(headers: Headers): boolean {
  const purpose = [headers.get("purpose"), headers.get("sec-purpose"), headers.get("x-moz")].join(" ")
  const agent = headers.get("user-agent") || ""
  return /prefetch|prerender/i.test(purpose) || /bot\b|crawler|spider|headless|preview|facebookexternalhit|whatsapp\//i.test(agent)
}
