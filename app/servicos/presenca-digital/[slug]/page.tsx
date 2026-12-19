import type { Metadata } from "next"
import { metadataFor, breadcrumb } from "@/lib/site/seo"
import { JsonLd } from "@/components/seo/json-ld"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Check, MessageCircle, Mail } from "lucide-react"
import { categoria, solucoes, buscarSolucao, mensagemWhatsapp } from "@/lib/catalogo/presenca-digital"
import { SolucaoIcon } from "@/components/catalogo/solucao-icon"

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export function generateStaticParams() { return solucoes.map(solucao => ({ slug: solucao.slug })) }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const solucao = buscarSolucao((await params).slug)
  if (!solucao) return {}
  return metadataFor(categoria.href + "/" + solucao.slug)
}

export default async function SolucaoPage({ params }: Props) {
  const solucao = buscarSolucao((await params).slug)
  if (!solucao) notFound()
  const validacao = solucao.status === "em-validacao"
  const assunto = encodeURIComponent("ADMulti — " + solucao.nome)
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-16">
      <JsonLd data={breadcrumb([{ name: "Serviços", path: "/servicos" }, { name: "Presença digital", path: categoria.href }, { name: solucao.nome, path: categoria.href + "/" + solucao.slug }])} />
      <nav aria-label="Caminho de navegação" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link href="/servicos" className="hover:text-primary">Serviços</Link><span aria-hidden="true">/</span>
        <Link href={categoria.href} className="hover:text-primary">Presença digital</Link>
      </nav>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.4fr_0.8fr] lg:gap-14">
        <article>
          <div className="mb-5 grid size-16 place-items-center rounded-lg bg-accent text-primary"><SolucaoIcon name={solucao.icone} size={34} /></div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">{validacao ? "Produto em validação" : "Serviço sob demanda"}</p>
          <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">{solucao.nome}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{solucao.descricao}</p>
          <h2 className="mt-10 font-heading text-2xl font-bold">{validacao ? "Aplicações previstas" : "Como podemos ajudar"}</h2>
          <ul className="mt-5 space-y-4">
            {solucao.beneficios.map(beneficio => <li key={beneficio} className="flex items-start gap-3 text-sm leading-relaxed"><Check size={19} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" /><span>{beneficio}</span></li>)}
          </ul>
          <Link href={categoria.href} className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft size={16} aria-hidden="true" /> Voltar para Presença digital</Link>
        </article>
        <aside className="rounded-lg border border-border bg-secondary/40 p-6 lg:sticky lg:top-28">
          <h2 className="font-heading text-xl font-semibold">{validacao ? "Demonstrar interesse" : "Vamos conversar?"}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{validacao ? "Este produto está em fase de validação. Ainda não há preço, prazo de lançamento ou disponibilidade comercial definidos." : "Conte um pouco sobre sua empresa para avaliarmos a necessidade e definirmos o escopo e o orçamento."}</p>
          <a href={mensagemWhatsapp(solucao)} target="_blank" rel="noopener noreferrer" className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground hover:bg-primary/90"><MessageCircle size={19} aria-hidden="true" />{validacao ? "Tenho interesse" : "Solicitar orçamento"}</a>
          <a href={"mailto:barreda@admulti.com.br?subject=" + assunto} className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-3 text-center text-sm font-semibold hover:bg-accent"><Mail size={18} aria-hidden="true" /> Enviar e-mail</a>
        </aside>
      </div>
    </div>
  )
}
