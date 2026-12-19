"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { BrandLogo } from "./brand-logo"
import { contactPath, isActiveSection, isCurrentPage, mainNavigation } from "@/lib/site/navigation"

export function Header() {
  const pathname = usePathname() || "/"
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md"
      onKeyDown={event => { if (event.key === "Escape" && open) { close(); toggle.current?.focus() } }}>
      <div className="mx-auto max-w-6xl px-4 sm:px-5 md:px-8">
        <div className="flex h-16 items-center justify-between gap-3 md:h-20">
          <Link href="/" aria-label="ADMulti — Início" onClick={close}><BrandLogo /></Link>
          <nav aria-label="Navegação principal" className="hidden items-center gap-4 md:flex lg:gap-8">
            {mainNavigation.map(link => (
              <Link key={link.href} href={link.href} aria-current={isCurrentPage(pathname, link.href) ? "page" : undefined}
                className={"rounded-sm py-2 text-sm font-medium transition-colors hover:text-primary " + (isActiveSection(pathname, link.href) ? "font-semibold text-primary" : "text-muted-foreground")}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <Link href={contactPath} onClick={close} aria-current={isCurrentPage(pathname, contactPath) ? "page" : undefined} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-md bg-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 sm:text-sm">Vamos conversar</Link>
            <button ref={toggle} type="button" aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} aria-controls="menu-mobile" onClick={() => setOpen(value => !value)} className="grid size-11 shrink-0 place-items-center rounded-md md:hidden">
              {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <nav id="menu-mobile" aria-label="Navegação mobile" hidden={!open} className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-border pb-4 pt-2 md:hidden">
          {mainNavigation.map(link => (
            <Link key={link.href} href={link.href} onClick={close} aria-current={isCurrentPage(pathname, link.href) ? "page" : undefined}
              className={"block min-h-11 rounded-md px-3 py-3 text-sm font-medium hover:bg-accent " + (isActiveSection(pathname, link.href) ? "bg-accent font-semibold text-primary" : "")}>
              {link.label}
            </Link>
          ))}
          <Link href={contactPath} onClick={close} className="block min-h-11 rounded-md px-3 py-3 text-sm font-medium hover:bg-accent">Contato</Link>
        </nav>
      </div>
    </header>
  )
}
