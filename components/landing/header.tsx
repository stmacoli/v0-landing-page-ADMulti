"use client"
import { useState } from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { BrandLogo } from "./brand-logo"
const links = [{ label: "Serviços", href: "/#servicos" }, { label: "Projetos", href: "/#projetos" }, { label: "Sobre", href: "/#sobre" }, { label: "Portfólio", href: "/portfolio/" }]
export function Header() {
 const [open,setOpen] = useState(false)
 return <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
  <div className="mx-auto max-w-6xl px-5 md:px-8">
   <div className="flex h-16 items-center justify-between gap-2 md:h-20">
    <Link href="/" aria-label="ADMulti — Início" onClick={()=>setOpen(false)}><BrandLogo /></Link>
    <nav aria-label="Navegação principal" className="hidden items-center gap-8 md:flex">{links.map(link=><a key={link.href} href={link.href} className="text-sm font-medium text-muted-foreground hover:text-primary">{link.label}</a>)}</nav>
    <div className="flex items-center gap-1"><a href="/#contato" onClick={()=>setOpen(false)} className="rounded-md bg-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 sm:text-sm">Vamos conversar</a>
    <button type="button" aria-label={open?"Fechar menu":"Abrir menu"} aria-expanded={open} aria-controls="menu-mobile" onClick={()=>setOpen(!open)} onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}} className="grid size-10 shrink-0 place-items-center rounded-md md:hidden">{open?<X size={22}/>:<Menu size={22}/>}</button></div>
   </div>
   <nav id="menu-mobile" aria-label="Navegação mobile" hidden={!open} className="border-t border-border pb-4 pt-2 md:hidden">{[...links,{label:"Contato",href:"/#contato"}].map(link=><a key={link.href} href={link.href} onClick={()=>setOpen(false)} className="block rounded-md px-2 py-3 text-sm font-medium hover:bg-accent">{link.label}</a>)}</nav>
  </div>
 </header>
}
