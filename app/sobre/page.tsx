import type { Metadata } from "next"
import { SiteShell } from "@/components/landing/site-shell"
import { About } from "@/components/landing/about"
import { Features } from "@/components/landing/features"
import { Contact } from "@/components/landing/contact"

export const metadata: Metadata = { title: "Sobre a ADMulti", description: "Conheça o propósito e a forma de trabalho da ADMulti: tecnologia acessível para pequenas e médias empresas." }

export default function SobrePage() {
  return <SiteShell><About asPage /><Features /><Contact /></SiteShell>
}
