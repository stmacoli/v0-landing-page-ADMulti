import { destinationFor } from "@/lib/analytics/model"
import { trackedRedirect } from "@/lib/analytics/redirect"

export const dynamic = "force-dynamic"

export function GET(request: Request) {
  return trackedRedirect(request, {
    piece: "szr-google-001", channel: "unknown", route: "/studiozileiderocha/links",
    destination: destinationFor("szr-google-001", "qr"), action: "google_review",
  })
}
export function HEAD() {
  return new Response(null, {
    status: 307, headers: { Location: destinationFor("szr-google-001", "qr"), "Cache-Control": "no-store" },
  })
}
