// Shared allowlists. These are public-facing piece identifiers, not credentials.
export const PIECES = ["adm-001", "szr-google-001"] as const
export type Piece = (typeof PIECES)[number]
export type Channel = "qr" | "nfc" | "unknown"
export type Route = "/" | "/links" | "/servicos" | "/portfolio"
export type Action = "whatsapp" | "services" | "portfolio" | "save_contact" | "home"

export type Attribution = { piece: Piece | null; channel: Channel }
export type ClientEvent = Attribution & {
  id: string
  kind: "page_view" | "link_click"
  route: Route
  action: Action | null
  session: string | null
}
export type AnalyticsEvent = Attribution & {
  id: string
  kind: "redirect_open" | "page_view" | "link_click"
  route: string
  action: Action | "google_review" | null
  session: string | null
}
export const UNKNOWN: Attribution = { piece: null, channel: "unknown" }
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const allowedActions = ["whatsapp", "services", "portfolio", "save_contact", "home"] as const
const allowedRoutes = ["/", "/links", "/servicos", "/portfolio"] as const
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
  return isPiece(piece) && (channel === "qr" || channel === "nfc") ? { piece, channel } : null
}

// Only declared sections are recorded; never arbitrary URL paths or query strings.
export function normalizeRoute(path: string): Route | null {
  const clean = path.replace(/\/+$/, "") || "/"
  if (clean === "/" || clean === "/links") return clean
  if (clean === "/servicos" || clean.startsWith("/servicos/")) return "/servicos"
  if (clean === "/portfolio" || clean.startsWith("/portfolio/")) return "/portfolio"
  return null
}

export function isAction(value: unknown): value is Action {
  return allowedActions.some(action => action === value)
}

// Source is the requested address; it does not prove a physical NFC tap or QR scan.
export function destinationFor(piece: Piece, channel: "qr" | "nfc"): string {
  if (piece === "szr-google-001") return googleReview
  const destination = channel === "qr" ? "/" : "/links"
  const params = new URLSearchParams({ am_piece: piece, am_channel: channel })
  return destination + "?" + params.toString()
}

export function validateClientEvent(value: unknown): ClientEvent | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const v = value as Record<string, unknown>
  const fields = ["id", "kind", "route", "piece", "channel", "action", "session"]
  if (Object.keys(v).some(key => !fields.includes(key))) return null
  if (!isUuid(v.id) || (v.kind !== "page_view" && v.kind !== "link_click")) return null
  if (!allowedRoutes.some(route => route === v.route)) return null
  if (v.piece !== null && !isPiece(v.piece)) return null
  if (!isChannel(v.channel) || (v.piece === null && v.channel !== "unknown")) return null
  if (v.session !== null && !isUuid(v.session)) return null
  if (v.kind === "page_view" && v.action !== null) return null
  if (v.kind === "link_click" && (!isAction(v.action) || v.route !== "/links")) return null
  return {
    id: v.id, kind: v.kind, route: v.route as Route,
    piece: v.piece as Piece | null, channel: v.channel,
    action: v.action as Action | null, session: v.session as string | null,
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
