import Link from "next/link"
import { BrandLogo } from "./brand-logo"
import { products, productPath } from "@/lib/catalogo/produtos"
import { contactPath, portfolioPath, privacyPath } from "@/lib/site/navigation"

const linkClass = "flex min-h-11 w-fit items-center rounded-sm text-sm text-white/80 hover:text-white hover:underline md:min-h-0"

export function Footer() {
  return (
    <footer className="focus-on-dark bg-[#08090F] text-white">
      <div className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="ADMulti — Início"><BrandLogo inverse /></Link>
            <p className="mt-3 text-sm text-white/75">clareza, controle e crescimento</p>
            <p className="mt-2 text-xs text-white/65">São Paulo · Atendimento digital</p>
          </div>
          <nav aria-label="Produtos no rodapé" className="space-y-1 md:space-y-3">
            <h2 className="text-sm font-semibold">Produtos</h2>
            {products.map(product => <Link key={product.slug} href={productPath(product.slug)} className={linkClass}>ADMulti {product.name}</Link>)}
            <Link href="/servicos" className={linkClass}>Todos os produtos e serviços</Link>
          </nav>
          <nav aria-label="Empresa no rodapé" className="space-y-1 md:space-y-3">
            <h2 className="text-sm font-semibold">Empresa</h2>
            <Link href="/cases" className={linkClass}>Cases de clientes</Link>
            <Link href="/sobre" className={linkClass}>Sobre a ADMulti</Link>
            <Link href={contactPath} className={linkClass}>Contato</Link>
            <Link href={privacyPath} className={linkClass}>Privacidade e métricas</Link>
          </nav>
          <nav aria-label="Portfólio e demonstrações" className="space-y-1 md:space-y-3">
            <h2 className="text-sm font-semibold">Conheça também</h2>
            <a href={portfolioPath} className={linkClass}>Portfólio profissional</a>
            <Link href="/links" className={linkClass}>Experimentar ADMulti Links</Link>
          </nav>
        </div>
        <p className="mt-8 border-t border-white/15 pt-5 text-xs text-white/65">© {new Date().getFullYear()} ADMulti. Todos os direitos reservados.</p>
      </div>
    </footer>
  )
}
