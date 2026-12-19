import "server-only"
import { after } from "next/server"
import { isAutomated, privacyBlocked, type AnalyticsEvent, type Channel, type Piece } from "./model"
import { analyticsEnabled, persistEvent } from "./storage"

export function trackedRedirect(
  request: Request,
  options: { piece: Piece; channel: Channel; destination: string; route: string; action?: "google_review" },
): Response {
  const { piece, channel, destination, route, action } = options
  if (analyticsEnabled() && !privacyBlocked(request.headers) && !isAutomated(request.headers)) {
    // Next.js 16: finish the write after sending the redirect, never delay navigation.
    const event: AnalyticsEvent = {
      id: crypto.randomUUID(), kind: "redirect_open", piece, channel,
      route, action: action ?? null, session: null,
    }
    const headers = new Headers(request.headers)
    after(async () => { await persistEvent(event, headers) })
  }
  return new Response(null, {
    status: 307,
    headers: { Location: destination, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  })
}
