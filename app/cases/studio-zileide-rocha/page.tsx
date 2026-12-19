import { JsonLd } from "@/components/seo/json-ld"
import { metadataFor, breadcrumb } from "@/lib/site/seo"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react"
import { SiteShell } from "@/components/landing/site-shell"
import { studioCase } from "@/lib/site/cases"

export const metadata = metadataFor("/cases/studio-zileide-rocha")

export default function StudioCasePage() {
  return (
    <SiteShell>
      <JsonLd data={breadcrumb([{ name: "Início", path: "/" }, { name: "Cases", path: "/cases" }, { name: studioCase.name, path: studioCase.href }])} />
      <section className="border-b border-border bg-gradient-to-br from-background to-accent/40">
        <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-12">
          <nav aria-label="Caminho de navegação" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:underline">Início</Link><span aria-hidden="true">/</span><Link href="/cases" className="hover:underline">Cases</Link><span aria-hidden="true">/</span><span aria-current="page">{studioCase.name}</span>
          </nav>
          <div className="mt-8 grid items-center gap-9 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-medium text-primary">Presença digital · Site publicado</p>
              <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">{studioCase.name}</h1>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{studioCase.summary}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={studioCase.site} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Visitar site publicado <ArrowUpRight size={18} aria-hidden="true" /></a>
                <a href={studioCase.technicalHref} className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-3 text-sm font-semibold hover:bg-accent">Estudo técnico no portfólio <ArrowUpRight size={18} aria-hidden="true" /></a>
              </div>
            </div>
            <img src={studioCase.screenshot} alt={studioCase.screenshotAlt} width={1910} height={943} className="h-auto w-full rounded-xl border border-border shadow-sm" />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16" aria-labelledby="challenge">
        <h2 id="challenge" className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">O desafio</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">{studioCase.challenge}</p>
        <h2 className="mt-12 font-heading text-2xl font-bold tracking-tight sm:text-3xl">O que foi entregue</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {studioCase.deliveries.map(delivery => <article key={delivery.title} className="rounded-lg border border-border bg-card p-5"><CheckCircle2 className="mb-4 text-primary" size={24} aria-hidden="true" /><h3 className="font-heading text-lg font-semibold">{delivery.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{delivery.description}</p></article>)}
        </div>
        <p className="mt-7 max-w-3xl text-sm leading-relaxed text-muted-foreground">O resultado demonstrado é o site publicado e seus canais de contato. Não atribuímos crescimento de clientes ou conversões ao projeto sem dados de medição verificados.</p>
      </section>
      <section className="border-y border-border bg-secondary/50 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <div><h2 className="font-heading text-2xl font-bold">Quer uma presença digital para sua empresa?</h2><p className="mt-2 text-muted-foreground">Conheça ADMulti Webs e converse sobre seu projeto.</p></div>
          <Link href="/servicos/webs" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Conhecer Webs <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-5 py-7 md:px-8"><Link href="/cases" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><ArrowLeft size={16} aria-hidden="true" /> Voltar aos cases</Link></div>
    </SiteShell>
  )
}
