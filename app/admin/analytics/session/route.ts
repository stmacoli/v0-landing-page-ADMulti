import { dashboardToken, signIn, signOut } from "@/lib/analytics/dashboard-server"
import { handleDashboardSession } from "@/lib/analytics/dashboard-session"

export const dynamic = "force-dynamic"
export async function POST(request: Request) {
  const result = await handleDashboardSession(request,{signIn,signOut,token:dashboardToken})
  console.info("[admulti-dashboard] session response",result.status,result.headers.has("set-cookie")?"cookie attached":"no cookie")
  return result
}
