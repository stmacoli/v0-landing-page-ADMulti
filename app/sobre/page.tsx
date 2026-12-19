import { metadataFor } from "@/lib/site/seo"
import { SiteShell } from "@/components/landing/site-shell"
import { About } from "@/components/landing/about"
import { Features } from "@/components/landing/features"
import { Contact } from "@/components/landing/contact"

export const metadata = metadataFor("/sobre")

export default function SobrePage() {
  return <SiteShell><About asPage /><Features /><Contact /></SiteShell>
}
