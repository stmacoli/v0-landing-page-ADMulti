import type { Metadata } from "next"
import Link from "next/link"
import { SiteShell } from "@/components/landing/site-shell"
import { analyticsEnabled } from "@/lib/analytics/storage"

export const metadata: Metadata = { title: "Privacidade e métricas | ADMulti", description: "Entenda quais métricas a ADMulti registra, como a coleta própria funciona e como ajustar suas preferências." }

export default function PrivacidadePage() {
  return (
    <SiteShell>
      <article className="mx-auto max-w-3xl px-5 py-12 md:px-8 md:py-16">
        <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">Privacidade e métricas</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">Este aviso explica a coleta de métricas do site e dos links gerenciados pela ADMulti.</p>
        <div className="mt-9 space-y-8 leading-relaxed text-muted-foreground">
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">O que registramos</h2><p>A coleta própria registra visualizações das seções monitoradas, aberturas de endereços identificados de cartões e cliques nos botões instrumentados do ADMulti Links. Quando disponíveis, também registra país e tipo de dispositivo. Não armazenamos nome, telefone, endereço IP, URL de referência ou conteúdo digitado na coleta própria.</p></section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Sequência de ações opcional</h2><p>Quando você autoriza essa modalidade, um identificador aleatório temporário na aba atual permite relacionar eventos monitorados da mesma sessão. Ele expira após 30 minutos sem atividade. As métricas básicas não dependem desse identificador. A coleta não identifica uma pessoa nem confirma compras, avaliações publicadas ou mensagens enviadas em serviços externos.</p></section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Retenção e acesso</h2><p>Os eventos individuais da coleta própria são mantidos por até 90 dias. O painel administrativo é restrito a contas autorizadas, e os indicadores apresentados são agregados.</p></section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Suas preferências</h2><p>Na seção de preferências, você pode manter somente métricas básicas, autorizar a sequência de ações ou desativar a coleta própria. Respeitamos os sinais de privacidade do navegador reconhecidos pela nossa implementação. A configuração de desativação é registrada em um cookie de preferência.</p>{analyticsEnabled() ? <a href="#preferencias-de-metricas" className="mt-4 inline-flex rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm font-semibold text-primary hover:underline">Ir para as preferências de métricas</a> : <p className="mt-4 text-sm">A coleta própria não está habilitada nesta versão do site.</p>}</section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Serviços de terceiros</h2><p>O site também utiliza infraestrutura e métricas da Vercel. Os links podem encaminhar para WhatsApp, Google e outros serviços, que têm suas próprias políticas. Desativar as métricas próprias da ADMulti não desativa as métricas independentes desses provedores.</p></section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Contato</h2><p>Para dúvidas sobre a coleta própria, <Link href="/contato" className="font-semibold text-primary underline underline-offset-2">entre em contato com a ADMulti</Link>.</p></section>
        </div>
      </article>
    </SiteShell>
  )
}
