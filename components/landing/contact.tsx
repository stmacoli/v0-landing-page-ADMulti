import { Mail, MessageCircle, ArrowUpRight } from "lucide-react"
const whatsapp = "https://wa.me/5511994474997?text=Ol%C3%A1%2C%20gostaria%20de%20conhecer%20os%20servi%C3%A7os%20da%20ADMulti."
export function Contact({ asPage = false }: { asPage?: boolean }) {
 const Heading = asPage ? "h1" : "h2"
 return <section id="contato" aria-labelledby="contact-title" className="focus-on-dark scroll-mt-24 bg-[#750097] py-16 text-white md:py-20"><div className="mx-auto grid max-w-6xl items-center gap-8 px-5 md:grid-cols-2 md:px-8">
  <div>{!asPage && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/80">Vamos conversar</p>}<Heading id="contact-title" className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">{asPage ? "Vamos conversar" : "O que podemos melhorar no seu negócio?"}</Heading><p className="mt-4 max-w-lg leading-relaxed text-white/90">Conte sua necessidade. Podemos conversar sobre alternativas e definir os próximos passos.</p></div>
  <div className="grid gap-3"><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-3 rounded-md bg-white p-4 text-[#750097] hover:bg-[#F4EAF7]"><MessageCircle size={23} className="shrink-0" aria-hidden="true"/><span className="min-w-0 flex-1"><span className="block font-semibold">Conversar pelo WhatsApp</span><span className="block text-xs">(11) 99447-4997</span></span><ArrowUpRight size={18} className="shrink-0" aria-hidden="true"/></a>
  <a href="mailto:barreda@admulti.com.br" className="flex min-w-0 items-center gap-3 rounded-md border border-white/50 p-4 hover:bg-white/10"><Mail size={23} className="shrink-0" aria-hidden="true"/><span className="min-w-0 flex-1"><span className="block font-semibold">Enviar e-mail</span><span className="block break-all text-sm text-white/90">barreda@admulti.com.br</span></span><ArrowUpRight size={18} className="shrink-0" aria-hidden="true"/></a></div>
 </div></section>
}
