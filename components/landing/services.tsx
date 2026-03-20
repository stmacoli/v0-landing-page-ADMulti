"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Monitor, 
  Shield, 
  Cloud, 
  Settings, 
  BarChart3, 
  Headphones 
} from "lucide-react"

const services = [
  {
    icon: Monitor,
    title: "Gestão de T.I.",
    description: "Gerenciamento completo de infraestrutura tecnológica, incluindo servidores, redes e estações de trabalho."
  },
  {
    icon: Shield,
    title: "Segurança Digital",
    description: "Proteção avançada contra ameaças cibernéticas com firewalls, antivírus e políticas de segurança."
  },
  {
    icon: Cloud,
    title: "Soluções em Nuvem",
    description: "Migração e gestão de ambientes cloud, backup automático e recuperação de desastres."
  },
  {
    icon: Settings,
    title: "Automação de Processos",
    description: "Implementação de sistemas automatizados para otimizar fluxos de trabalho e aumentar produtividade."
  },
  {
    icon: BarChart3,
    title: "Consultoria Administrativa",
    description: "Análise e reestruturação de processos administrativos para máxima eficiência operacional."
  },
  {
    icon: Headphones,
    title: "Suporte 24/7",
    description: "Equipe técnica disponível 24 horas para resolver problemas e manter sua operação funcionando."
  }
]

export function Services() {
  return (
    <section id="servicos" className="py-24 md:py-32 bg-secondary/30">
      <div className="container mx-auto px-4 md:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Nossos Serviços
          </span>
          <h2 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
            Soluções completas para sua empresa
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Oferecemos uma gama completa de serviços em administração e tecnologia, 
            adaptados às necessidades específicas do seu negócio.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <Card 
              key={service.title}
              className="group bg-card hover:bg-accent/50 border-border hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader>
                <div className="w-14 h-14 rounded-xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center mb-4 transition-colors duration-300">
                  <service.icon className="w-7 h-7 text-primary" />
                </div>
                <CardTitle className="font-[family-name:var(--font-heading)] text-xl text-foreground group-hover:text-primary transition-colors">
                  {service.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-muted-foreground text-base leading-relaxed">
                  {service.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
