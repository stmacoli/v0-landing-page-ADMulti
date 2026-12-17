export function GET() {
  return new Response(null, {
    status: 307,
    headers: {
      Location: "/portfolio/",
      "Cache-Control": "no-store",
    },
  })
}
