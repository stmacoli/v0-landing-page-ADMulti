import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SiteShell } from "@/components/landing/site-shell"

export default function NotFound() {
  return <SiteShell><section className="mx-auto max-w-3xl px-5 py-20 md:px-8">
    <h1 className="font-heading text-4xl font-bold tracking-tight">Página não encontrada</h1>
    <p className="mt-4 text-lg text-muted-foreground">O endereço solicitado não está disponível. Você pode voltar ao início ou conhecer nossos produtos.</p>
    <div className="mt-7 flex flex-wrap gap-3"><Link href="/" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">Voltar ao início <ArrowRight size={17} aria-hidden="true" /></Link><Link href="/servicos" className="rounded-md border border-border px-4 py-3 text-sm font-semibold hover:bg-accent">Ver produtos</Link></div>
  </section></SiteShell>
}
