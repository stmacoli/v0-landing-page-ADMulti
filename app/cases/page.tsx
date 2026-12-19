import type { Metadata } from "next"
import { SiteShell } from "@/components/landing/site-shell"
import { Projects } from "@/components/landing/projects"
import { Contact } from "@/components/landing/contact"

export const metadata: Metadata = { title: "Cases de clientes | ADMulti", description: "Conheça projetos comerciais desenvolvidos para negócios reais, começando pelo Studio Zileide Rocha." }

export default function CasesPage() {
  return <SiteShell><Projects asPage /><Contact /></SiteShell>
}
