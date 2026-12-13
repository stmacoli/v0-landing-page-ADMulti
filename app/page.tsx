import { Header } from "@/components/landing/header"
import { Hero } from "@/components/landing/hero"
import { Services } from "@/components/landing/services"
import { Projects } from "@/components/landing/projects"
import { Features } from "@/components/landing/features"
import { About } from "@/components/landing/about"
import { Contact } from "@/components/landing/contact"
import { Footer } from "@/components/landing/footer"
export default function Home() {
  return <><a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-background focus:p-3">Pular para o conteúdo</a><Header /><main id="conteudo"><Hero /><Services /><Projects /><Features /><About /><Contact /></main><Footer /></>
}
