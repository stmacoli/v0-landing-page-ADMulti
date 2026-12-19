"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { COOKIE, signIn, signOut, dashboardToken } from "@/lib/analytics/dashboard-server"
export async function login(form: FormData) {
  const email = form.get("email")
  const password = form.get("password")
  if (typeof email !== "string" || typeof password !== "string" || email.length > 254 || password.length > 256 || !email.includes("@") || !password) redirect("/admin/analytics?error=credentials")
  const session = await signIn(email.trim(), password)
  if (!session.ok) redirect("/admin/analytics?error=" + session.reason)
  (await cookies()).set(COOKIE, session.token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: session.maxAge })
  redirect("/admin/analytics")
}
export async function logout() {
  const token = await dashboardToken()
  await signOut(token)
  ;(await cookies()).set(COOKIE, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 })
  redirect("/admin/analytics")
}
