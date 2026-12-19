import { SiteShell } from "@/components/landing/site-shell"
import { Hero } from "@/components/landing/hero"
import { Services } from "@/components/landing/services"
import { Projects } from "@/components/landing/projects"
import { Features } from "@/components/landing/features"
import { About } from "@/components/landing/about"
import { Contact } from "@/components/landing/contact"

export default function Home() {
  return <SiteShell><Hero /><Services /><Projects /><Features /><About /><Contact /></SiteShell>
}
