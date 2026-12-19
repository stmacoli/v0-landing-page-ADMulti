import type { ReactNode } from "react"
import { Header } from "./header"
import { Footer } from "./footer"

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-background focus:p-3">Pular para o conteúdo</a>
      <Header />
      <main id="conteudo" tabIndex={-1} className="min-h-[65vh] scroll-mt-24">{children}</main>
      <Footer />
    </>
  )
}
