import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, ContactRound, Globe, MessageCircle } from "lucide-react"
import { BrandLogo } from "@/components/landing/brand-logo"

export const metadata: Metadata = {
  title: "ADMulti Links",
  description: "Fale com a ADMulti, conheça os serviços e acesse o portfólio.",
}

const whatsapp = "https://wa.me/5511994474997?text=Ol%C3%A1%2C%20gostaria%20de%20conhecer%20os%20servi%C3%A7os%20da%20ADMulti."

const links = [
  { label: "Conhecer os serviços", href: "/#servicos", icon: Globe },
  { label: "Ver o portfólio", href: "/portfolio/", icon: BriefcaseBusiness },
]

const actionClass = "flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors sm:text-base"
const secondaryClass = "border border-border bg-card text-foreground hover:border-primary/50 hover:bg-accent"

export default function LinksPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-secondary/60 px-5 py-10 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-background px-5 py-8 shadow-sm sm:p-9">
        <header className="mb-7 text-center">
          <h1>
            <Link href="/" data-am-action="home" aria-label="ADMulti — página inicial" className="inline-block rounded-sm">
              <BrandLogo className="text-[2.5rem]" />
            </Link>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Software, Sistemas e Automação
          </p>
        </header>
        <nav aria-label="Links da ADMulti">
          <ul className="grid gap-3">
            <li>
              <a href={whatsapp} data-am-action="whatsapp" className={`${actionClass} bg-primary text-primary-foreground hover:bg-primary/90`}>
                <MessageCircle size={21} className="shrink-0" aria-hidden="true" />
                <span className="flex-1">Falar no WhatsApp</span>
                <ArrowUpRight size={19} className="shrink-0" aria-hidden="true" />
              </a>
            </li>
            {links.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link href={href} data-am-action={href === "/#servicos" ? "services" : "portfolio"} className={`${actionClass} ${secondaryClass}`}>
                  <Icon size={21} className="shrink-0 text-primary" aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  <ArrowRight size={19} className="shrink-0 text-primary" aria-hidden="true" />
                </Link>
              </li>
            ))}
            <li>
              <a href="/admulti.vcf" data-am-action="save_contact" download className={`${actionClass} ${secondaryClass}`}>
                <ContactRound size={21} className="shrink-0 text-primary" aria-hidden="true" />
                <span className="flex-1">Salvar contato</span>
                <ArrowRight size={19} className="shrink-0 text-primary" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </main>
  )
}

