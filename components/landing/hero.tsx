import Link from "next/link"
import { ArrowRight, ArrowUpRight, Globe, MessageCircle, UserRound, Link2 } from "lucide-react"
import { BrandLogo } from "./brand-logo"

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden border-b border-border">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-2/3 bg-gradient-to-l from-accent/75 to-transparent" />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-24">
        <div>
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Software, sistemas e automação</p>
          <h1 id="hero-title" className="font-heading text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl lg:text-[3.6rem]">Sua empresa mais conectada, organizada e <span className="text-primary">pronta para crescer.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">Sites, links inteligentes, soluções NFC, indicadores e suporte para pequenas empresas. Tecnologia adequada à realidade do seu negócio.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#servicos" className="inline-flex min-h-12 items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Conheça nossos produtos <ArrowRight size={17} aria-hidden="true" /></a>
            <a href="#contato" className="inline-flex min-h-12 items-center rounded-md border border-border bg-background px-5 py-3 text-sm font-semibold hover:bg-accent">Ver opções de contato</a>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 border-b border-border pb-5">
            <div className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent text-primary"><Link2 size={26} aria-hidden="true" /></span>
              <div><BrandLogo className="!text-xl" /><p className="mt-1 text-sm font-medium text-muted-foreground">Links</p></div>
            </div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">Demonstração real</span>
          </div>
          <p className="mt-5 font-heading text-xl font-semibold">Um único link, várias formas de conectar.</p>
          <div className="mt-5 grid gap-2.5">
            {[{icon: MessageCircle, label:"WhatsApp", detail:"Iniciar atendimento"}, {icon: Globe, label:"Site institucional", detail:"Conhecer a empresa"}, {icon: UserRound, label:"Contato profissional", detail:"Salvar informações"}].map(({icon:Icon,label,detail}) => (
              <div key={label} className="flex items-center gap-3 rounded-lg border border-border bg-secondary/45 px-4 py-3"><Icon size={19} className="shrink-0 text-primary" aria-hidden="true"/><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{label}</span><span className="block text-xs text-muted-foreground">{detail}</span></span></div>
            ))}
          </div>
          <Link href="/links" className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground hover:border-primary">Experimentar ADMulti Links <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  )
}
