import Link from "next/link"
import { BrandLogo } from "./brand-logo"
export function Footer() {
 return <footer className="bg-[#08090F] text-white"><div className="mx-auto max-w-6xl px-5 py-10 md:px-8"><div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
  <div><Link href="/" aria-label="ADMulti — Início"><BrandLogo inverse/></Link><p className="mt-3 text-sm text-white/75">clareza, controle e crescimento</p><p className="mt-2 text-xs text-white/65">São Paulo · Atendimento digital</p></div>
  <nav aria-label="Navegação do rodapé" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/80"><a href="/#servicos" className="hover:text-white">Serviços</a><a href="/#projetos" className="hover:text-white">Projetos</a><a href="/#sobre" className="hover:text-white">Sobre</a><a href="/#contato" className="hover:text-white">Contato</a><a href="/orcamento" className="hover:text-white">Orçamento</a><a href="https://www.admulti.com.br/" className="hover:text-white">Portfólio</a></nav>
 </div><p className="mt-8 border-t border-white/15 pt-5 text-xs text-white/65">© {new Date().getFullYear()} ADMulti. Todos os direitos reservados.</p></div></footer>
}
