"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, Play } from "lucide-react"

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/30 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Text Content */}
          <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/50 border border-primary/20">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">Soluções inteligentes para sua empresa</span>
            </div>

            <h1 className="font-[family-name:var(--font-heading)] text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight text-balance">
              Transformamos{" "}
              <span className="text-primary">tecnologia</span>{" "}
              em resultados para seu negócio
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
              Somos especialistas em administração e T.I., oferecendo soluções 
              completas para otimizar processos e impulsionar o crescimento 
              da sua empresa.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg px-8 py-6 group"
              >
                Começar Agora
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-primary/30 hover:bg-accent text-foreground text-lg px-8 py-6"
              >
                <Play className="mr-2 h-5 w-5" />
                Ver Demonstração
              </Button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 pt-8 border-t border-border">
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
                <p className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl font-bold text-primary">+150</p>
                <p className="text-muted-foreground">Clientes Ativos</p>
              </div>
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-500">
                <p className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl font-bold text-primary">98%</p>
                <p className="text-muted-foreground">Satisfação</p>
              </div>
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-700">
                <p className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl font-bold text-primary">10+</p>
                <p className="text-muted-foreground">Anos de Experiência</p>
              </div>
            </div>
          </div>

          {/* Visual Element */}
          <div className="relative animate-in fade-in slide-in-from-right-8 duration-700 delay-200">
            <div className="relative z-10">
              {/* Main Card */}
              <div className="bg-card rounded-2xl shadow-2xl shadow-primary/10 border border-border p-8 transform hover:scale-[1.02] transition-transform duration-300">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                
                <div className="space-y-4">
                  <div className="h-4 bg-accent rounded w-3/4 animate-pulse" />
                  <div className="h-4 bg-accent rounded w-1/2 animate-pulse delay-100" />
                  <div className="h-32 bg-primary/10 rounded-lg mt-6 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-16 h-16 mx-auto bg-primary/20 rounded-full flex items-center justify-center mb-3">
                        <div className="w-8 h-8 bg-primary rounded-lg" />
                      </div>
                      <p className="text-sm text-muted-foreground">Dashboard Interativo</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    <div className="h-20 bg-accent rounded-lg flex flex-col items-center justify-center">
                      <p className="text-2xl font-bold text-primary">24h</p>
                      <p className="text-xs text-muted-foreground">Suporte</p>
                    </div>
                    <div className="h-20 bg-accent rounded-lg flex flex-col items-center justify-center">
                      <p className="text-2xl font-bold text-primary">99%</p>
                      <p className="text-xs text-muted-foreground">Uptime</p>
                    </div>
                    <div className="h-20 bg-accent rounded-lg flex flex-col items-center justify-center">
                      <p className="text-2xl font-bold text-primary">SSL</p>
                      <p className="text-xs text-muted-foreground">Segurança</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg animate-bounce">
                <span className="text-sm font-semibold">+47% Eficiência</span>
              </div>
              <div className="absolute -bottom-4 -left-4 bg-card border border-border px-4 py-2 rounded-lg shadow-lg">
                <span className="text-sm text-muted-foreground">Automação completa</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
