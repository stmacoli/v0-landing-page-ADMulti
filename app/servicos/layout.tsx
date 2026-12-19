import type { ReactNode } from "react"
import { SiteShell } from "@/components/landing/site-shell"

export default function ServicesLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>
}
