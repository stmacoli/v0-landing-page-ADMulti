import type { ReactNode } from "react"
import { Header } from "@/components/landing/header"
import { Footer } from "@/components/landing/footer"

export default function ServicesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-background focus:p-3">Pular para o conteúdo</a>
      <Header />
      <main id="conteudo" className="min-h-[65vh]">{children}</main>
      <Footer />
    </>
  )
}
