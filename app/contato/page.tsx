import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SiteShell } from "@/components/landing/site-shell"
import { Contact } from "@/components/landing/contact"

export const metadata: Metadata = { title: "Contato | ADMulti", description: "Converse com a ADMulti pelo WhatsApp profissional ou e-mail para avaliar soluções digitais e suporte." }

export default function ContatoPage() {
  return (
    <SiteShell>
      <Contact asPage />
      <section aria-labelledby="prepare-contact" className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <h2 id="prepare-contact" className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">O que nos ajuda a entender sua necessidade</h2>
        <ul className="mt-5 list-disc space-y-3 pl-5 text-muted-foreground">
          <li>O tipo de negócio e os serviços que você oferece.</li>
          <li>O problema que quer resolver ou o produto que deseja conhecer.</li>
          <li>Os canais ou ferramentas que já utiliza, se houver.</li>
        </ul>
        <Link href="/servicos" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Conhecer os produtos e serviços <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    </SiteShell>
  )
}
