import type { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '@/components/landing/header'
import { Footer } from '@/components/landing/footer'
import QuoteForm from './quote-form'
import { intakeEnabled } from '@/lib/quote-intake-config'
import './quote.css'

export const metadata: Metadata = {
  title: 'Solicitar orçamento | ADMulti',
  description: 'Conte sobre as necessidades da sua empresa e conheça as soluções da ADMulti.',
  robots: { index: false, follow: false },
}
export const dynamic = 'force-dynamic'
export default function QuotePage() {
  const canSubmit = intakeEnabled()
  return <>
    <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-background focus:p-3">Pular para o conteúdo</a>
    <Header />
    <main id="conteudo" className="quote-page mx-auto max-w-6xl px-5 pb-16 pt-10 md:px-8 md:pb-24 md:pt-14">
      <nav className="quote-breadcrumbs" aria-label="Localização"><Link href="/">Início</Link><span aria-hidden="true">/</span><span aria-current="page">Orçamento</span></nav>
      <div className="quote-intro">
        <p className="eyebrow">ADMULTI / SOLUÇÕES PARA EMPRESAS</p>
        <h1 className="font-heading text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl">Transforme suas necessidades em <em>soluções.</em></h1>
        <p className="quote-lead">Escolha os serviços, descreva seu negócio e revise uma solicitação personalizada.</p>
        <p className="quote-preview-label">{canSubmit ? 'Solicitação de orçamento' : 'Prévia funcional • envio ainda indisponível'}</p>
      </div>
      <QuoteForm canSubmit={canSubmit} />
    </main>
    <Footer />
  </>
}
