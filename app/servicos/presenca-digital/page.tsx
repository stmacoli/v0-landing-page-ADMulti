import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { categoria, solucoes, type Status } from "@/lib/catalogo/presenca-digital"
import { SolucaoIcon } from "@/components/catalogo/solucao-icon"

export const metadata: Metadata = { title: "Presença digital | ADMulti", description: categoria.descricao }

function Grupo({ status, titulo, descricao }: { status: Status; titulo: string; descricao: string }) {
  return (
    <section className="mt-12" aria-labelledby={status}>
      <h2 id={status} className="font-heading text-2xl font-bold tracking-tight">{titulo}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{descricao}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {solucoes.filter(solucao => solucao.status === status).map(solucao => (
          <Link key={solucao.slug} href={categoria.href + "/" + solucao.slug} className="group flex min-w-0 items-start gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-accent/25">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-accent text-primary"><SolucaoIcon name={solucao.icone} /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading font-semibold">{solucao.nome}</span>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{solucao.resumo}</span>
              <span className="mt-3 block text-xs font-semibold text-primary">{status === "sob-demanda" ? "Conhecer serviço" : "Conhecer proposta"}</span>
            </span>
            <ArrowUpRight size={17} className="shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function PresencaDigitalPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-16">
      <Link href="/servicos" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft size={16} aria-hidden="true" /> Todos os serviços</Link>
      <div className="mt-8 border-b border-border pb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Nossas soluções</p>
        <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">{categoria.nome}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{categoria.descricao}</p>
      </div>
      <Grupo status="sob-demanda" titulo="Serviços sob demanda" descricao="Soluções contratadas conforme a necessidade e o escopo do seu negócio." />
      <Grupo status="em-validacao" titulo="Novas soluções em desenvolvimento" descricao="Conheça os produtos NFC que estamos validando. Ainda não disponíveis para contratação regular." />
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-secondary/40 p-5 md:p-7">
        <div><h2 className="font-heading text-lg font-semibold">Precisa de ajuda para escolher?</h2><p className="mt-1 text-sm text-muted-foreground">Conte sua necessidade e podemos conversar sobre as alternativas.</p></div>
        <Link href="/#contato" className="rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Vamos conversar</Link>
      </div>
    </div>
  )
}
