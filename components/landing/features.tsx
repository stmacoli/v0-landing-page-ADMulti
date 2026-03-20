"use client"

import { Zap, Target, TrendingUp, Users } from "lucide-react"

const features = [
  {
    icon: Zap,
    title: "Agilidade",
    description: "Implementações rápidas e eficientes que minimizam o tempo de inatividade.",
    stat: "3x",
    statLabel: "mais rápido"
  },
  {
    icon: Target,
    title: "Precisão",
    description: "Soluções sob medida que atendem exatamente às necessidades do seu negócio.",
    stat: "100%",
    statLabel: "personalizado"
  },
  {
    icon: TrendingUp,
    title: "Crescimento",
    description: "Estratégias que impulsionam resultados e escalam com sua empresa.",
    stat: "47%",
    statLabel: "de economia"
  },
  {
    icon: Users,
    title: "Parceria",
    description: "Relacionamento próximo e comprometido com o sucesso dos nossos clientes.",
    stat: "98%",
    statLabel: "fidelização"
  }
]

export function Features() {
  return (
    <section id="diferenciais" className="py-24 md:py-32 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 md:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary-foreground/20 text-primary-foreground text-sm font-medium mb-4">
            Diferenciais
          </span>
          <h2 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-balance">
            Por que escolher a TechAdmin?
          </h2>
          <p className="text-lg text-primary-foreground/80 leading-relaxed">
            Nossa abordagem única combina tecnologia de ponta com atendimento 
            humanizado para entregar resultados excepcionais.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div 
              key={feature.title}
              className="group text-center p-8 rounded-2xl bg-primary-foreground/5 hover:bg-primary-foreground/10 border border-primary-foreground/10 hover:border-primary-foreground/20 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="w-16 h-16 mx-auto rounded-xl bg-primary-foreground/10 group-hover:bg-primary-foreground/20 flex items-center justify-center mb-6 transition-all duration-300 group-hover:scale-110">
                <feature.icon className="w-8 h-8 text-primary-foreground" />
              </div>
              
              <h3 className="font-[family-name:var(--font-heading)] text-xl font-bold mb-3">
                {feature.title}
              </h3>
              
              <p className="text-primary-foreground/70 mb-6 leading-relaxed">
                {feature.description}
              </p>
              
              <div className="pt-4 border-t border-primary-foreground/10">
                <p className="font-[family-name:var(--font-heading)] text-3xl font-bold">
                  {feature.stat}
                </p>
                <p className="text-sm text-primary-foreground/60">
                  {feature.statLabel}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
