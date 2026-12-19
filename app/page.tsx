import { metadataFor, homeStructuredData } from "@/lib/site/seo"
import { JsonLd } from "@/components/seo/json-ld"
import { SiteShell } from "@/components/landing/site-shell"
import { Hero } from "@/components/landing/hero"
import { Services } from "@/components/landing/services"
import { Projects } from "@/components/landing/projects"
import { Features } from "@/components/landing/features"
import { About } from "@/components/landing/about"
import { Contact } from "@/components/landing/contact"

export const metadata = {
  ...metadataFor("/"),
  verification: { google: "oBM5Zo57eKQfkb3lkkmawwvF4FDsCkWEsadoRfFnBy4" },
}

export default function Home() {
  return <SiteShell><JsonLd data={homeStructuredData} /><Hero /><Services /><Projects /><Features /><About /><Contact /></SiteShell>
}
