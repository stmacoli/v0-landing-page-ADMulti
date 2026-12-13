import { Globe, Workflow, Database, Code2, ShieldCheck } from "lucide-react"
const services = [
 {icon:Globe,title:"Presença digital",description:"Sites, landing pages, e-mails profissionais e presença no Google."},
 {icon:Workflow,title:"Automação de processos",description:"Automação de tarefas repetitivas, documentos, relatórios e fluxos administrativos."},
 {icon:Database,title:"Dados e organização digital",description:"Planilhas, indicadores, dashboards e organização de arquivos e informações."},
 {icon:Code2,title:"Sistemas personalizados",description:"Aplicações web, agendas e ferramentas de gestão desenvolvidas sob demanda."},
 {icon:ShieldCheck,title:"Consultoria em tecnologia",description:"Diagnóstico, organização de ferramentas, armazenamento e rotinas de backup."},
]
export function Services() {
 return <section id="servicos" aria-labelledby="services-title" className="scroll-mt-24 bg-secondary/40 py-16 md:py-24"><div className="mx-auto max-w-6xl px-5 md:px-8">
  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Nossos serviços</p>
  <h2 id="services-title" className="max-w-2xl font-heading text-3xl font-bold tracking-tight sm:text-4xl">Soluções para o dia a dia da sua empresa.</h2>
  <p className="mt-4 max-w-2xl text-muted-foreground">Serviços contratados conforme sua necessidade, sem exigir que você tenha uma estrutura própria de tecnologia.</p>
  <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.map(({icon:Icon,title,description})=><article key={title} className="rounded-lg border border-border bg-card p-6 hover:border-primary/40"><div className="mb-4 grid size-11 place-items-center rounded-md bg-accent text-primary"><Icon size={23} strokeWidth={1.7} aria-hidden="true"/></div><h3 className="font-heading text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p></article>)}
   <div className="flex flex-col justify-center rounded-lg border border-dashed border-primary/35 bg-accent/40 p-6"><h3 className="font-heading text-lg font-semibold">Não sabe por onde começar?</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Conte o que precisa melhorar. Podemos identificar juntos uma solução adequada.</p><a href="#contato" className="mt-4 w-fit text-sm font-semibold text-primary hover:underline">Conversar sobre sua necessidade ↗</a></div>
  </div></div></section>
}
