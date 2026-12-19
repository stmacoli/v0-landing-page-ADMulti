import type { Metadata } from "next"
import { metadataFor, breadcrumb, organizationId, absoluteUrl } from "@/lib/site/seo"
import { JsonLd } from "@/components/seo/json-ld"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Mail, MessageCircle } from "lucide-react"
import { products, findProduct, productPath, productWhatsApp } from "@/lib/catalogo/produtos"
import { BrandLogo } from "@/components/landing/brand-logo"
import { ProductIcon } from "@/components/catalogo/product-icon"

type Props = { params: Promise<{ produto: string }> }
export const dynamicParams = false
export function generateStaticParams() { return products.map(product => ({ produto: product.slug })) }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = findProduct((await params).produto)
  return product ? metadataFor(productPath(product.slug)) : {}
}

export default async function ProductPage({ params }: Props) {
  const product = findProduct((await params).produto)
  if (!product) notFound()
  const related = products.filter(item => product.related.includes(item.slug))
  const subject = encodeURIComponent(`ADMulti — ${product.name}`)
  return (
    <>
      <JsonLd data={breadcrumb([{ name: "Início", path: "/" }, { name: "Produtos", path: "/servicos" }, { name: product.name, path: productPath(product.slug) }])} />
      {(["webs", "links", "support"] as string[]).includes(product.slug) && <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: "ADMulti " + product.name, description: product.description, url: absoluteUrl(productPath(product.slug)), provider: { "@id": organizationId } }} />}
      <section aria-labelledby="product-title" className="border-b border-border bg-gradient-to-br from-background to-accent/35">
        <div className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-12">
          <nav aria-label="Caminho de navegação" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><Link href="/" className="hover:text-primary hover:underline">Início</Link><span aria-hidden="true">/</span><Link href="/servicos" className="hover:text-primary hover:underline">Produtos</Link><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></nav>
          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:gap-14">
            <div className="min-w-0">
              <div className="mb-5 flex flex-wrap items-center gap-3"><span className="grid size-16 place-items-center rounded-xl bg-accent text-primary"><ProductIcon slug={product.slug} size={36} /></span>{product.status && <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">{product.status}</span>}</div>
              <h1 id="product-title" className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-heading text-4xl font-bold tracking-tight sm:text-5xl"><BrandLogo className="!text-4xl sm:!text-5xl"/><span className="font-light text-muted-foreground" aria-hidden="true">|</span><span>{product.name}</span></h1>
              <p className="mt-5 font-heading text-2xl font-semibold leading-tight sm:text-3xl">{product.headline}</p>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{product.description}</p>
              <p className="mt-6 text-sm leading-relaxed"><span className="font-semibold">Para quem:</span> <span className="text-muted-foreground">{product.audience}</span></p>
            </div>
            <aside aria-labelledby="product-contact" className="rounded-xl border border-border bg-card p-6 shadow-sm lg:mt-5">
              <h2 id="product-contact" className="font-heading text-xl font-semibold">{product.slug === "nfc" ? "Manifestar interesse" : "Vamos conversar?"}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{product.availability}</p>
              <a href={productWhatsApp(product)} target="_blank" rel="noopener noreferrer" className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground hover:bg-primary/90"><MessageCircle size={19} aria-hidden="true" />{product.cta}</a>
              <a href={`mailto:barreda@admulti.com.br?subject=${subject}`} className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-3 text-center text-sm font-semibold hover:bg-accent"><Mail size={18} aria-hidden="true" /> Enviar e-mail</a>
              <p className="mt-4 text-center text-xs text-muted-foreground">WhatsApp profissional: (11) 99447-4997</p>
            </aside>
          </div>
        </div>
      </section>
      <section aria-labelledby="benefits-title" className="py-12 md:py-16"><div className="mx-auto max-w-6xl px-5 md:px-8"><h2 id="benefits-title" className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">Como essa solução pode ajudar</h2><div className="mt-7 grid gap-4 md:grid-cols-3">{product.benefits.map(benefit => <article key={benefit.title} className="rounded-lg border border-border bg-card p-5"><CheckCircle2 size={23} className="mb-4 text-primary" aria-hidden="true"/><h3 className="font-heading text-lg font-semibold">{benefit.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{benefit.description}</p></article>)}</div></div></section>
      {product.resources.length > 0 && <section aria-labelledby="resources-title" className="border-y border-border bg-secondary/40 py-12 md:py-16"><div className="mx-auto max-w-6xl px-5 md:px-8"><h2 id="resources-title" className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{product.slug === "links" ? "Conheça na prática" : product.slug === "nfc" ? "Formatos em desenvolvimento" : "Explore as soluções"}</h2><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{product.resources.map(resource => <Link key={resource.href} href={resource.href} className="group flex flex-col rounded-lg border border-border bg-card p-5 hover:border-primary/50"><span className="flex items-start justify-between gap-2 font-heading text-base font-semibold">{resource.label}<ArrowUpRight size={17} className="shrink-0 text-primary" aria-hidden="true"/></span><span className="mt-2 text-sm leading-relaxed text-muted-foreground">{resource.description}</span></Link>)}</div></div></section>}
      <section aria-labelledby="related-title" className="py-12 md:py-16"><div className="mx-auto max-w-6xl px-5 md:px-8"><h2 id="related-title" className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">Combine com outras soluções ADMulti</h2><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map(item => <Link key={item.slug} href={productPath(item.slug)} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4 hover:border-primary/50"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-primary"><ProductIcon slug={item.slug} size={23}/></span><span className="min-w-0 flex-1"><span className="block font-heading text-base font-semibold">ADMulti {item.name}</span><span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{item.summary}</span></span><ArrowRight size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true"/></Link>)}</div><Link href="/servicos" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><ArrowLeft size={16} aria-hidden="true"/> Voltar para todos os produtos</Link></div></section>
    </>
  )
}
