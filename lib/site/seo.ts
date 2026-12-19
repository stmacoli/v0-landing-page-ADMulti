import type { Metadata } from "next"

export const siteOrigin = "https://admulti.com.br"
export const socialImage = { url: siteOrigin + "/og", width: 1200, height: 630, alt: "ADMulti — Tecnologia para pequenas empresas" } as const

type SeoPage = { path: string; title: string; description: string; index?: boolean }
export const seoPages: readonly SeoPage[] = [
  {"path":"/","title":"ADMulti | Sites, sistemas, automação e soluções NFC","description":"Tecnologia para pequenas empresas em São Paulo: sites profissionais, links inteligentes, soluções NFC em validação, indicadores e suporte digital."},
  {"path":"/servicos","title":"Produtos e serviços de tecnologia | ADMulti","description":"Conheça ADMulti Webs, Links, NFC, Analytics e Support, além de automação, organização de dados e sistemas personalizados para empresas."},
  {"path":"/servicos/webs","title":"Sites profissionais e presença digital | ADMulti Webs","description":"Desenvolvimento de sites, landing pages, SEO local e organização da presença digital para comércios e pequenas empresas."},
  {"path":"/servicos/links","title":"Links inteligentes e páginas de contato | ADMulti Links","description":"Reúna WhatsApp, site, redes sociais e avaliação no Google em uma página de contato personalizada ou em links de acesso direto."},
  {"path":"/servicos/nfc","title":"Cartões, plaquinhas e chaveiros NFC | ADMulti NFC","description":"Conheça a proposta de cartões de visita, plaquinhas e chaveiros com NFC para conectar clientes aos seus canais digitais. Produtos em validação."},
  {"path":"/servicos/analytics","title":"Analytics de links, QR Code e NFC | ADMulti","description":"Conheça o monitoramento de acessos por origem, visualizações e cliques dos links ADMulti. Infraestrutura interna, oferta comercial em evolução."},
  {"path":"/servicos/support","title":"Suporte tecnológico para pequenas empresas | ADMulti","description":"Orientação em Windows, Android, Canva, impressão, organização de arquivos e ferramentas digitais. Atendimento sob demanda."},
  {"path":"/servicos/presenca-digital","title":"Soluções de presença digital | ADMulti","description":"Explore soluções para o Google, sites, domínio, e-mail profissional e SEO local, além de propostas de materiais inteligentes com NFC."},
  {"path":"/servicos/presenca-digital/google","title":"Perfil da Empresa no Google e Maps | ADMulti","description":"Configuração e organização do Perfil da Empresa no Google: informações, categorias, fotos, horários e orientação para avaliações genuínas."},
  {"path":"/servicos/presenca-digital/sites","title":"Desenvolvimento de sites e landing pages | ADMulti","description":"Sites responsivos para apresentar serviços, fortalecer a identidade do negócio e facilitar o atendimento pelo WhatsApp e outros canais."},
  {"path":"/servicos/presenca-digital/dominios-e-hospedagem","title":"Domínios e hospedagem de sites | ADMulti","description":"Orientação para registro de domínio, configuração de DNS, hospedagem, publicação e organização dos acessos do seu site."},
  {"path":"/servicos/presenca-digital/email-profissional","title":"E-mail profissional com domínio próprio | ADMulti","description":"Configuração de e-mail corporativo, assinaturas e organização da comunicação da sua empresa conforme as ferramentas utilizadas."},
  {"path":"/servicos/presenca-digital/seo-local","title":"SEO local para pequenos negócios | ADMulti","description":"Organize conteúdo, informações comerciais e presença digital para facilitar a descoberta do seu negócio na busca local, sem garantia de posição."},
  {"path":"/servicos/presenca-digital/cartoes-nfc","title":"Cartões de visita inteligentes NFC | ADMulti","description":"Conheça o conceito de cartão de visita NFC personalizado para compartilhar contato, site ou WhatsApp por aproximação. Em validação."},
  {"path":"/servicos/presenca-digital/plaquetas-nfc","title":"Plaquinhas NFC para avaliações e atendimento | ADMulti","description":"Proposta de plaquinhas NFC para facilitar o acesso a avaliações voluntárias no Google, cardápios, informações e agendamentos. Em validação."},
  {"path":"/servicos/presenca-digital/chaveiros-nfc","title":"Chaveiros inteligentes com NFC | ADMulti","description":"Proposta de chaveiros NFC personalizados para compartilhar páginas de contato e links comerciais por aproximação. Em validação."},
  {"path":"/cases","title":"Cases de clientes e projetos comerciais | ADMulti","description":"Veja soluções digitais desenvolvidas para negócios reais, começando pelo site comercial do Studio Zileide Rocha, no Tatuapé."},
  {"path":"/cases/studio-zileide-rocha","title":"Case Studio Zileide Rocha: site comercial | ADMulti","description":"Conheça o site desenvolvido para um salão de beleza no Tatuapé, com identidade própria, informações de serviços e agendamento via WhatsApp."},
  {"path":"/sobre","title":"Sobre a ADMulti | Tecnologia para pequenas empresas","description":"Conheça o propósito e a forma de trabalho da ADMulti: tecnologia acessível, organização, autonomia e soluções alinhadas ao seu negócio."},
  {"path":"/contato","title":"Contato e orçamento de soluções digitais | ADMulti","description":"Converse com a ADMulti pelo WhatsApp profissional ou e-mail para avaliar sites, links inteligentes, automações e suporte tecnológico."},
  {"path":"/privacidade","title":"Privacidade e métricas | ADMulti","description":"Saiba como funcionam as métricas próprias da ADMulti, quais dados são registrados, sua retenção e as opções de preferência de coleta."},
  {"path":"/links","title":"Contato digital da ADMulti | ADMulti Links","description":"Fale com a ADMulti no WhatsApp, conheça os produtos, acesse o portfólio ou salve o contato profissional.","index":false},
]

export function absoluteUrl(path: string) {
  return siteOrigin + path
}

export function metadataFor(path: string): Metadata {
  const page = seoPages.find(item => item.path === path)
  if (!page) throw new Error("SEO metadata not declared for " + path)
  const url = absoluteUrl(page.path)
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    ...(page.index === false ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "website", locale: "pt_BR", siteName: "ADMulti",
      title: page.title, description: page.description, url,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title, description: page.description,
      images: [socialImage],
    },
  }
}
export function sitemapUrls() {
  return seoPages.filter(page => page.index !== false).map(page => absoluteUrl(page.path))
}

export const organizationId = siteOrigin + "/#organization"
export const websiteId = siteOrigin + "/#website"

export const homeStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: "ADMulti",
      url: siteOrigin + "/",
      logo: { "@type": "ImageObject", url: siteOrigin + "/icon.svg", width: 180, height: 180 },
      description: seoPages[0].description,
      contactPoint: {
        "@type": "ContactPoint", contactType: "customer service",
        telephone: "+55 11 99447-4997", email: "barreda@admulti.com.br",
        availableLanguage: "pt-BR",
      },
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: siteOrigin + "/",
      name: "ADMulti",
      inLanguage: "pt-BR",
      publisher: { "@id": organizationId },
    },
  ],
}

export function breadcrumb(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.path),
    })),
  }
}

// Serialize even if future input is dynamic; do not let content terminate the script element.
export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}
