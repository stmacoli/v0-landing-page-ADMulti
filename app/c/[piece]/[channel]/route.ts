import { destinationFor, isPiece } from "@/lib/analytics/model"
import { trackedRedirect } from "@/lib/analytics/redirect"

export const dynamic = "force-dynamic"

type Context = { params: Promise<{ piece: string; channel: string }> }
export async function GET(request: Request, { params }: Context) {
  const { piece, channel } = await params
  if (!isPiece(piece) || (channel !== "qr" && channel !== "nfc")) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } })
  }
  return trackedRedirect(request, {
    piece, channel, route: "/c/" + piece + "/" + channel,
    destination: destinationFor(piece, channel),
    action: piece === "szr-google-001" ? "google_review" : undefined,
  })
}
export async function HEAD(_request: Request, { params }: Context) {
  const { piece, channel } = await params
  if (!isPiece(piece) || (channel !== "qr" && channel !== "nfc")) {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } })
  }
  return new Response(null, { status: 307, headers: { Location: destinationFor(piece, channel), "Cache-Control": "no-store" } })
}
