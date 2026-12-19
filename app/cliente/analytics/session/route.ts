import { handleDashboardSession } from "@/lib/analytics/dashboard-session"
import { clientToken, signInClient } from "@/lib/analytics/client-server"
import { signOut } from "@/lib/analytics/dashboard-server"

export const dynamic="force-dynamic"
export async function POST(request:Request) {
  return handleDashboardSession(request,{signIn:signInClient,signOut,token:clientToken},"client")
}
