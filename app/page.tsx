import { Header } from "@/components/landing/header"
import { Hero } from "@/components/landing/hero"
import { Services } from "@/components/landing/services"
import { ToolsCarousel } from "@/components/landing/tools-carousel"
import { About } from "@/components/landing/about"
import { Features } from "@/components/landing/features"
import { Contact } from "@/components/landing/contact"
import { Footer } from "@/components/landing/footer"

export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <Hero />
      <Services />
      <ToolsCarousel />
      <About />
      <Features />
      <Contact />
      <Footer />
    </main>
  )
}
