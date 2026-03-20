"use client"

import { CheckCircle2 } from "lucide-react"

const highlights = [
  "Equipe certificada e especializada",
  "Metodologias ágeis de trabalho",
  "Foco em resultados mensuráveis",
  "Atendimento personalizado",
  "Parceiros tecnológicos de confiança",
  "Compromisso com inovação"
]

export function About() {
  return (
    <section id="sobre" className="py-24 md:py-32 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Visual Element */}
          <div className="relative animate-in fade-in slide-in-from-left-8 duration-700">
            <div className="relative">
              {/* Main Image Placeholder */}
              <div className="aspect-square md:aspect-[4/3] bg-primary/10 rounded-2xl overflow-hidden">
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="w-24 h-24 mx-auto bg-primary/20 rounded-full flex items-center justify-center mb-6">
                      <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
                        <span className="text-primary-foreground font-bold text-2xl">TA</span>
                      </div>
                    </div>
                    <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-primary">
                      TechAdmin
                    </p>
                    <p className="text-muted-foreground mt-2">
                      Excelência em administração e T.I.
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating Stats Card */}
              <div className="absolute -bottom-6 -right-6 bg-card border border-border rounded-xl p-6 shadow-xl shadow-primary/10 animate-in fade-in slide-in-from-right-4 duration-500 delay-300">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground">+500</p>
                    <p className="text-sm text-muted-foreground">Projetos Entregues</p>
                  </div>
                </div>
              </div>

              {/* Background decoration */}
              <div className="absolute -top-4 -left-4 w-full h-full border-2 border-primary/20 rounded-2xl -z-10" />
            </div>
          </div>

          {/* Content */}
          <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-700 delay-200">
            <div>
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                Sobre Nós
              </span>
              <h2 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
                Mais de uma década transformando negócios
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                Desde 2014, a TechAdmin tem sido referência em soluções de administração 
                e tecnologia da informação. Nossa missão é simplificar a complexidade 
                tecnológica para que você possa focar no que realmente importa: 
                crescer seu negócio.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Combinamos expertise técnica com visão estratégica para entregar 
                resultados que fazem diferença. Cada projeto é uma oportunidade 
                de superar expectativas e construir parcerias duradouras.
              </p>
            </div>

            {/* Highlights Grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              {highlights.map((item, index) => (
                <div 
                  key={item}
                  className="flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300"
                  style={{ animationDelay: `${400 + index * 100}ms` }}
                >
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-foreground font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
