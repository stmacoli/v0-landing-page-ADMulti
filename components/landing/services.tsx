"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  FileText, 
  Calendar, 
  Cloud, 
  Settings, 
  Layout, 
  Headphones 
} from "lucide-react"

const services = [
  {
    icon: FileText,
    title: "Automação de Contratos",
    description: "Criamos sistemas simples para gerar, organizar e gerenciar seus contratos automaticamente, sem complicação."
  },
  {
    icon: Calendar,
    title: "Agenda Digital",
    description: "Organize seus compromissos e da sua equipe em um só lugar. Lembretes, agendamentos e gestão de tempo fácil."
  },
  {
    icon: Cloud,
    title: "Soluções em Nuvem",
    description: "Seus arquivos seguros e acessíveis de qualquer lugar. Organização e backup sem preocupação."
  },
  {
    icon: Settings,
    title: "Automação de Processos",
    description: "Automatizamos tarefas repetitivas para você ganhar tempo e focar no que realmente importa."
  },
  {
    icon: Layout,
    title: "Landing Page",
    description: "Criamos páginas modernas e profissionais para apresentar seu negócio e atrair mais clientes."
  },
  {
    icon: Headphones,
    title: "Suporte Dedicado",
    description: "Estamos sempre disponíveis para ajudar. Atendimento humanizado e solução rápida para suas dúvidas."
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
            O que podemos fazer por você
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Soluções práticas e fáceis de usar para organizar sua empresa 
            e simplificar o dia a dia do seu negócio.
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
