import Link from "next/link"
import { ArrowUpRight, ArrowRight, Workflow, Database, Code2, ShieldCheck } from "lucide-react"
import { products, productPath } from "@/lib/catalogo/produtos"
import { ProductIcon } from "@/components/catalogo/product-icon"
import { BrandLogo } from "./brand-logo"

const custom = [
  { icon: Workflow, title: "Automação", description: "Tarefas repetitivas, documentos e fluxos de trabalho." },
  { icon: Database, title: "Dados e organização", description: "Planilhas, indicadores, dados e arquivos digitais." },
  { icon: Code2, title: "Sistemas personalizados", description: "Aplicações e ferramentas de gestão sob demanda." },
  { icon: ShieldCheck, title: "Consultoria", description: "Diagnóstico e orientação para sua rotina tecnológica." },
]

export function Services({ asPage = false }: { asPage?: boolean }) {
  const Heading = asPage ? "h1" : "h2"
  return (
    <section id="servicos" aria-labelledby="services-title" className="scroll-mt-24 bg-secondary/40 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        {asPage ? <p className="mb-3 text-sm text-muted-foreground"><Link href="/" className="hover:text-primary hover:underline">Início</Link><span aria-hidden="true"> / </span>Produtos</p> : <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Nossos produtos</p>}
        <Heading id="services-title" className={`max-w-3xl font-heading font-bold tracking-tight ${asPage ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"}`}>{asPage ? "Produtos e serviços ADMulti" : "Escolha o que sua empresa precisa."}</Heading>
        <p className="mt-4 max-w-2xl text-muted-foreground">Cinco soluções que podem ser utilizadas separadamente ou em conjunto, de acordo com sua necessidade.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map(product => (
            <Link key={product.slug} href={productPath(product.slug)} className="group flex min-w-0 flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/60 hover:bg-accent/25 focus-visible:ring-2 focus-visible:ring-primary">
              <div className="mb-5 flex items-center justify-between gap-2"><span className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent text-primary"><ProductIcon slug={product.slug} /></span>{product.status && <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground ring-1 ring-border">{product.status}</span>}</div>
              <h3 className="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-heading text-lg font-semibold"><BrandLogo className="!text-lg"/><span className="font-normal text-muted-foreground" aria-hidden="true">|</span><span>{product.name}</span></h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{product.summary}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">Conhecer {product.name} <ArrowUpRight size={16} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
          <a href="#sob-demanda" className="group flex flex-col justify-center rounded-xl border border-dashed border-primary/35 bg-accent/35 p-6 hover:border-primary">
            <h3 className="font-heading text-xl font-semibold">Sua necessidade é diferente?</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Também desenvolvemos automações, sistemas e soluções de organização conforme a realidade da sua empresa.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">Soluções sob demanda <ArrowRight size={16} aria-hidden="true" /></span>
          </a>
        </div>
        <div id="sob-demanda" className="mt-14 scroll-mt-24 border-t border-border pt-9">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="font-heading text-2xl font-bold tracking-tight">Soluções sob demanda</h2><p className="mt-2 max-w-xl text-sm text-muted-foreground">Para processos e necessidades específicas do seu negócio.</p></div><a href="#contato" className="inline-flex min-h-10 shrink-0 items-center gap-2 text-sm font-semibold text-primary hover:underline">Conversar sobre meu projeto <ArrowRight size={16} aria-hidden="true" /></a></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{custom.map(({icon:Icon,title,description}) => <article key={title} className="rounded-lg border border-border bg-card p-4"><Icon size={21} aria-hidden="true" className="mb-3 text-primary" /><h3 className="font-heading text-sm font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p></article>)}</div>
          <Link href="/servicos/presenca-digital" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">Ver também o catálogo de presença digital <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  )
}
