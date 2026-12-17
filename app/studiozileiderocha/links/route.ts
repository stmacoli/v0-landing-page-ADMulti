const googleReviewUrl = "https://search.google.com/local/writereview?placeid=ChIJgc_Xjwj5zpQRbJmZTe5wmxA"

export function GET() {
  return new Response(null, {
    status: 307,
    headers: {
      Location: googleReviewUrl,
      "Cache-Control": "no-store",
    },
  })
}
