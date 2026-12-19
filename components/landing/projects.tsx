import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { studioCase } from "@/lib/site/cases"
import { portfolioPath } from "@/lib/site/navigation"

export function Projects({ asPage = false }: { asPage?: boolean }) {
  const Heading = asPage ? "h1" : "h2"
  const CaseHeading = asPage ? "h2" : "h3"
  return (
    <section id="projetos" aria-labelledby="projects-title" className="scroll-mt-24 border-b border-border py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        {!asPage && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Cases de clientes</p>}
        <Heading id="projects-title" className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{asPage ? "Cases de clientes" : "Tecnologia na prática."}</Heading>
        <p className="mt-4 max-w-2xl text-muted-foreground">Conheça como aplicamos tecnologia a necessidades de negócios reais.</p>
        <article className="mt-9 grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-[1.1fr_0.9fr]">
          <div className="flex items-center bg-secondary/60 p-3 sm:p-6">
            <img src={studioCase.screenshot} alt={studioCase.screenshotAlt} width={1910} height={943} loading="lazy" className="h-auto w-full rounded-md border border-border shadow-sm" />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="text-sm font-medium text-primary">{studioCase.category} · Site publicado</p>
            <CaseHeading className="mt-3 font-heading text-2xl font-bold tracking-tight">{studioCase.name}</CaseHeading>
            <p className="mt-4 leading-relaxed text-muted-foreground">{studioCase.summary}</p>
            <Link href={studioCase.href} className="mt-6 inline-flex w-fit items-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Conhecer o case <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </article>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          {!asPage && <Link href="/cases" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Ver cases de clientes <ArrowRight size={16} aria-hidden="true" /></Link>}
          <a href={portfolioPath} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary hover:underline">Projetos técnicos e pessoais no portfólio profissional <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  )
}
