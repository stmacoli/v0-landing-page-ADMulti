"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { 
  Field, 
  FieldGroup, 
  FieldLabel 
} from "@/components/ui/field"
import { Mail, Phone, MapPin, Send } from "lucide-react"

const contactInfo = [
  {
    icon: Mail,
    label: "E-mail",
    value: "contato@admulti.com.br",
    href: "mailto:contato@admulti.com.br"
  },
  {
    icon: Phone,
    label: "WhatsApp",
    value: "(11) 99999-9999",
    href: "https://wa.me/5511999999999"
  },
  {
    icon: MapPin,
    label: "Atendimento",
    value: "Online - Todo Brasil",
    href: "#"
  }
]

export function Contact() {
  return (
    <section id="contato" className="py-24 md:py-32 bg-secondary/30">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Contact Info */}
          <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
            <div>
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                Contato
              </span>
              <h2 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 text-balance">
                Vamos organizar seu negócio juntos?
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Entre em contato e conte como podemos ajudar. Estamos prontos para 
                entender suas necessidades e encontrar a melhor solução para você.
              </p>
            </div>

            {/* Contact Cards */}
            <div className="space-y-4">
              {contactInfo.map((item, index) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 group animate-in fade-in slide-in-from-left-4"
                  style={{ animationDelay: `${200 + index * 100}ms` }}
                >
                  <div className="w-12 h-12 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                    <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {item.value}
                    </p>
                  </div>
                </a>
              ))}
            </div>

            {/* CTA */}
            <div className="pt-8 border-t border-border">
              <p className="text-muted-foreground leading-relaxed">
                Prefere conversar diretamente? Mande uma mensagem no WhatsApp 
                que respondemos rapidinho!
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="animate-in fade-in slide-in-from-right-8 duration-700 delay-200">
            <div className="bg-card rounded-2xl border border-border p-8 shadow-xl shadow-primary/5">
              <h3 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-foreground mb-6">
                Envie sua mensagem
              </h3>
              
              <form className="space-y-6">
                <FieldGroup>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field>
                      <FieldLabel htmlFor="name">Nome</FieldLabel>
                      <Input 
                        id="name" 
                        placeholder="Seu nome completo" 
                        className="bg-background"
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="email">E-mail</FieldLabel>
                      <Input 
                        id="email" 
                        type="email" 
                        placeholder="seu@email.com"
                        className="bg-background"
                      />
                    </Field>
                  </div>
                  
                  <Field>
                    <FieldLabel htmlFor="company">Empresa</FieldLabel>
                    <Input 
                      id="company" 
                      placeholder="Nome da sua empresa"
                      className="bg-background"
                    />
                  </Field>
                  
                  <Field>
                    <FieldLabel htmlFor="subject">Assunto</FieldLabel>
                    <Input 
                      id="subject" 
                      placeholder="Como podemos ajudar?"
                      className="bg-background"
                    />
                  </Field>
                  
                  <Field>
                    <FieldLabel htmlFor="message">Mensagem</FieldLabel>
                    <Textarea 
                      id="message" 
                      placeholder="Descreva seu projeto ou necessidade..."
                      rows={4}
                      className="bg-background resize-none"
                    />
                  </Field>
                </FieldGroup>

                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground group"
                >
                  Enviar Mensagem
                  <Send className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
