const steps = [
 {title:"Entendemos",description:"Conhecemos sua rotina, suas dificuldades e o que você precisa melhorar."},
 {title:"Planejamos",description:"Definimos prioridades, escopo e uma solução compatível com seu negócio."},
 {title:"Implementamos",description:"Desenvolvemos e configuramos as ferramentas de acordo com o combinado."},
 {title:"Acompanhamos",description:"Orientamos o uso e avaliamos melhorias conforme o serviço contratado."},
]
export function Features() {
 return <section id="como-trabalhamos" aria-labelledby="process-title" className="scroll-mt-24 bg-secondary/40 py-16 md:py-24"><div className="mx-auto max-w-6xl px-5 md:px-8"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Como trabalhamos</p><h2 id="process-title" className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">Da necessidade à solução.</h2><p className="mt-4 max-w-2xl text-muted-foreground">Um processo claro, com decisões explicadas e expectativas alinhadas.</p>
  <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{steps.map((step,index)=><li key={step.title} className="border-t border-primary/35 pt-5"><p className="mb-4 text-2xl font-semibold tabular-nums text-primary">{String(index+1).padStart(2,"0")}</p><h3 className="font-heading text-lg font-semibold">{step.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.description}</p></li>)}</ol></div></section>
}
