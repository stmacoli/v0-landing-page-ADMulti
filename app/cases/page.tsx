import { metadataFor } from "@/lib/site/seo"
import { SiteShell } from "@/components/landing/site-shell"
import { Projects } from "@/components/landing/projects"
import { Contact } from "@/components/landing/contact"

export const metadata = metadataFor("/cases")

export default function CasesPage() {
  return <SiteShell><Projects asPage /><Contact /></SiteShell>
}
