import { ArrowRight, Globe, Workflow, FolderOpen, LayoutDashboard } from "lucide-react"
import { BrandLogo } from "./brand-logo"
const areas = [
 {icon:Globe,title:"Presença digital",detail:"Sites e Google"},
 {icon:Workflow,title:"Automação",detail:"Tarefas e processos"},
 {icon:FolderOpen,title:"Organização",detail:"Dados e arquivos"},
 {icon:LayoutDashboard,title:"Gestão",detail:"Sistemas e indicadores"},
]
export function Hero() {
 return <section aria-labelledby="hero-title" className="relative isolate overflow-hidden border-b border-border">
  <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-2/3 bg-gradient-to-l from-accent/60 to-transparent"/>
  <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-28">
   <div><p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Software, sistemas e automação</p>
    <h1 id="hero-title" className="font-heading text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl lg:text-[3.6rem]">Clareza para decidir. Controle para gerir. <span className="text-primary">Tecnologia para crescer.</span></h1>
    <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">Ajudamos pequenas e médias empresas a organizar processos, fortalecer sua presença digital e reduzir tarefas manuais com soluções adequadas à sua realidade.</p>
    <div className="mt-8 flex flex-wrap gap-3"><a href="/orcamento" className="inline-flex min-h-12 items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Solicitar orçamento <ArrowRight size={17} aria-hidden="true"/></a><a href="#servicos" className="inline-flex min-h-12 items-center rounded-md border border-border bg-background px-5 py-3 text-sm font-semibold hover:bg-accent">Conheça os serviços</a></div>
   </div>
   <div className="rounded-2xl border border-border bg-background/90 p-5 sm:p-8">
    <div className="mb-5 flex items-center justify-between gap-2 border-b border-border pb-5"><BrandLogo className="text-xl"/><span className="text-xs text-muted-foreground">Áreas de atuação</span></div>
    <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">{areas.map(({icon:Icon,title,detail})=><div key={title} className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-4"><Icon size={22} strokeWidth={1.6} className="text-primary" aria-hidden="true"/><p className="text-sm font-semibold">{title}</p><p className="text-xs leading-relaxed text-muted-foreground">{detail}</p></div>)}</div>
    <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Soluções conectadas à rotina da sua empresa.</p>
   </div>
  </div>
 </section>
}
