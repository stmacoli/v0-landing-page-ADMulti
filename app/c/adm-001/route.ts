import { destinationFor } from "@/lib/analytics/model"
import { trackedRedirect } from "@/lib/analytics/redirect"

export const dynamic = "force-dynamic"

export function GET(request: Request) {
  return trackedRedirect(request, {
    piece: "adm-001", channel: "qr", route: "/c/adm-001",
    destination: destinationFor("adm-001", "qr"),
  })
}

export function HEAD() {
  return new Response(null, {
    status: 307, headers: { Location: destinationFor("adm-001", "qr"), "Cache-Control": "no-store" },
  })
}
