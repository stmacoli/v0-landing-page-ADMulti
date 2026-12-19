import { metadataFor } from "@/lib/site/seo"
import Link from "next/link"
import { SiteShell } from "@/components/landing/site-shell"
import { analyticsEnabled } from "@/lib/analytics/storage"

export const metadata = metadataFor("/privacidade")

export default function PrivacidadePage() {
  return (
    <SiteShell>
      <article className="mx-auto max-w-3xl px-5 py-12 md:px-8 md:py-16">
        <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">Privacidade e métricas</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">Este aviso explica a coleta de métricas do site e dos links gerenciados pela ADMulti.</p>
        <div className="mt-9 space-y-8 leading-relaxed text-muted-foreground">
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">O que registramos</h2><p>A coleta própria registra visualizações das páginas comerciais monitoradas, aberturas de endereços identificados de cartões, cliques em destinos comerciais e categorias da origem de tráfego (por exemplo, Google ou Instagram). A referência e parâmetros de campanha são classificados no navegador; a URL, o texto e os parâmetros originais não são enviados. Quando disponíveis, também registra país e tipo de dispositivo. Não armazenamos nome, telefone, endereço IP, URL de referência ou conteúdo digitado na coleta própria.</p></section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Análise de navegação opcional</h2><p>Quando você autoriza essa modalidade, um identificador aleatório temporário na aba atual permite relacionar eventos monitorados da mesma sessão. Ele expira após 30 minutos sem atividade. Com essa autorização, também medimos uma amostra do tempo de página visível até a primeira saída ou ocultação (faixas de 5 segundos, até 10 minutos) e a maior faixa da rolagem disponível (0, 25, 50, 75 ou 100%). Não gravamos a tela, coordenadas de cliques, textos digitados nem a sessão de navegação fora do site. As métricas básicas não dependem desse identificador. A coleta não identifica uma pessoa nem confirma compras, avaliações publicadas ou mensagens enviadas em serviços externos.</p></section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Retenção e acesso</h2><p>Os eventos individuais da coleta própria são mantidos por até 90 dias. O painel administrativo é restrito a contas autorizadas, e os indicadores apresentados são agregados.</p></section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Suas preferências</h2><p>Na seção de preferências, você pode manter somente métricas básicas, autorizar a análise de navegação ou desativar a coleta própria. Respeitamos os sinais de privacidade do navegador reconhecidos pela nossa implementação. A configuração de desativação é registrada em um cookie de preferência.</p>{analyticsEnabled() ? <a href="#preferencias-de-metricas" className="mt-4 inline-flex rounded-md border border-primary/30 bg-accent px-4 py-3 text-sm font-semibold text-primary hover:underline">Ir para as preferências de métricas</a> : <p className="mt-4 text-sm">A coleta própria não está habilitada nesta versão do site.</p>}</section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Serviços de terceiros</h2><p>O site também utiliza infraestrutura e métricas da Vercel. Os links podem encaminhar para WhatsApp, Google e outros serviços, que têm suas próprias políticas. Desativar as métricas próprias da ADMulti não desativa as métricas independentes desses provedores.</p></section>
          <section><h2 className="mb-3 font-heading text-xl font-semibold text-foreground">Contato</h2><p>Para dúvidas sobre a coleta própria, <Link href="/contato" className="font-semibold text-primary underline underline-offset-2">entre em contato com a ADMulti</Link>.</p></section>
        </div>
      </article>
    </SiteShell>
  )
}
