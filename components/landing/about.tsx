import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { BrandLogo } from "./brand-logo"
export function About({ asPage = false }: { asPage?: boolean }) {
 const Heading = asPage ? "h1" : "h2"
 return <section id="sobre" aria-labelledby="about-title" className="scroll-mt-24 border-y border-border py-16 md:py-24"><div className="mx-auto grid max-w-6xl items-center gap-10 px-5 md:grid-cols-2 md:px-8 lg:gap-20">
  <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-border bg-accent/35 p-6 text-center sm:min-h-64"><BrandLogo className="!text-5xl sm:!text-6xl"/><p className="mt-4 text-sm font-medium text-muted-foreground">clareza, controle e crescimento</p></div>
  <div>{!asPage && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Sobre a ADMulti</p>}<Heading id="about-title" className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{asPage ? "Sobre a ADMulti" : "Tecnologia acessível, com propósito."}</Heading><p className="mt-5 leading-relaxed text-muted-foreground">A ADMulti nasceu com a proposta de aproximar a tecnologia da realidade de pequenas e médias empresas. Acreditamos que boas soluções começam com a compreensão do problema, não com a escolha de uma ferramenta.</p><p className="mt-4 leading-relaxed text-muted-foreground">Nosso objetivo é simplificar processos e ajudar negócios a trabalhar com mais organização, autonomia e controle.</p>{!asPage && <Link href="/sobre" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Conheça a ADMulti <ArrowRight size={16} aria-hidden="true" /></Link>}</div>
 </div></section>
}
