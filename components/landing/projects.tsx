import { ArrowUpRight, Globe, Database, Film } from "lucide-react"
const projects = [
 {icon:Globe,name:"Studio Zileide Rocha",type:"Projeto para cliente",category:"Presença digital",description:"Site institucional e iniciativas de organização e presença digital para um negócio local.",href:"/portfolio/projetos/studio-zileide-rocha/"},
 {icon:Database,name:"Data Manager",type:"Projeto técnico",category:"Dados e automação",description:"Ferramentas para organização, auditoria e processamento de acervos digitais.",href:"/portfolio/projetos/dropbox-manager/"},
 {icon:Film,name:"CinemaClube",type:"Projeto pessoal",category:"Desenvolvimento web",description:"Aplicação colaborativa para organizar sessões de filmes, indicações e avaliações.",href:"/portfolio/projetos/cinemaclube/"},
]
export function Projects() {
 return <section id="projetos" aria-labelledby="projects-title" className="scroll-mt-24 border-y border-border py-16 md:py-24"><div className="mx-auto max-w-6xl px-5 md:px-8">
  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Projetos selecionados</p><h2 id="projects-title" className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">Tecnologia na prática.</h2><p className="mt-4 max-w-2xl text-muted-foreground">Uma seleção de trabalhos e projetos que demonstram nossa experiência em desenvolvimento e organização digital.</p>
  <div className="mt-10 grid gap-4 md:grid-cols-3">{projects.map(({icon:Icon,...project})=><article key={project.name} className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-6"><div className="mb-5 flex items-center justify-between gap-3"><Icon size={28} strokeWidth={1.5} className="shrink-0 text-primary" aria-hidden="true"/><span className="text-right text-xs font-medium text-muted-foreground">{project.type}</span></div><p className="mb-2 text-xs text-primary">{project.category}</p><h3 className="font-heading text-xl font-semibold">{project.name}</h3><p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{project.description}</p>{project.href&&<a href={project.href} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Ver estudo de caso <ArrowUpRight size={16} aria-hidden="true"/></a>}</article>)}</div>
  <a href="/portfolio/" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Conheça o portfólio profissional <ArrowUpRight size={16} aria-hidden="true"/></a>
 </div></section>
}
