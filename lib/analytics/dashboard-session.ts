// Standard HTTP POST/303 + host-only cookie, independent of React server actions.
export const COOKIE = "__Host-admulti-dashboard"
export const CLIENT_COOKIE = "__Host-admulti-client"
// Fixed server-side areas; form input cannot select a cookie or redirect target.
const AREAS = { admin: { path: "/admin/analytics", cookie: COOKIE }, client: { path: "/cliente/analytics", cookie: CLIENT_COOKIE } } as const
export type SignInResult = { ok: true; token: string; maxAge: number } | { ok: false; reason: "credentials" | "permission" | "unavailable" }
type Dependencies = {
  signIn: (email: string, password: string) => Promise<SignInResult>
  signOut: (token: string | null) => Promise<void>
  token: () => Promise<string | null>
}
function response(location: string, cookie?: string) {
  const headers = new Headers({"Location": location, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex"})
  if (cookie) headers.set("Set-Cookie", cookie)
  return new Response(null, {status:303,headers})
}
function sessionCookie(name: string, token: string, maxAge: number) {
  return name + "=" + token + "; Path=/; Max-Age=" + maxAge + "; HttpOnly; Secure; SameSite=Lax"
}
// Enforce the actual byte limit even when Content-Length is absent.
export async function readDashboardForm(request: Request): Promise<URLSearchParams | null> {
  const limit = 4096
  const contentType = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase()
  const declared = request.headers.get("content-length")
  if (contentType !== "application/x-www-form-urlencoded" || !request.body ||
      (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > limit))) return null
  const reader = request.body.getReader()
  const decoder = new TextDecoder("utf-8", { fatal: true })
  let size = 0
  let text = ""
  try {
    for (;;) {
      const {done,value} = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) { await reader.cancel(); return null }
      text += decoder.decode(value, {stream:true})
    }
    text += decoder.decode()
    return new URLSearchParams(text)
  } catch { return null }
  finally { reader.releaseLock() }
}
export async function handleDashboardSession(request: Request, deps: Dependencies, area: keyof typeof AREAS = "admin") {
  const {path, cookie} = AREAS[area]
  // A native browser form POST supplies Origin. Do not allow cross-origin login or logout.
  try {
    const origin = new URL(request.headers.get("origin") ?? "")
    const host = request.headers.get("host") ?? new URL(request.url).host
    if (origin.protocol !== "https:" || origin.host !== host || origin.origin !== request.headers.get("origin")) {
      return new Response(null,{status:403,headers:{"Cache-Control":"no-store"}})
    }
  } catch { return new Response(null,{status:403,headers:{"Cache-Control":"no-store"}}) }
  const form = await readDashboardForm(request)
  if (!form) return new Response(null,{status:400,headers:{"Cache-Control":"no-store"}})
  if (form.get("intent") === "logout") {
    await deps.signOut(await deps.token())
    return response(path,sessionCookie(cookie,"",0))
  }
  const email = form.get("email")?.trim()
  const password = form.get("password")
  if (!email || email.length > 254 || !email.includes("@") || !password || password.length > 256) return response(path+"?error=credentials")
  const session = await deps.signIn(email,password)
  if (!session.ok) return response(path+"?error="+session.reason)
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(session.token) || session.token.length > 3500 || !Number.isInteger(session.maxAge) || session.maxAge <= 0 || session.maxAge > 1800) return response(path+"?error=unavailable")
  return response(path,sessionCookie(cookie,session.token,session.maxAge))
}
