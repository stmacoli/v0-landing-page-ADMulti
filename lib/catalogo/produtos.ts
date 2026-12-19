export type ProductSlug = "webs" | "links" | "nfc" | "analytics" | "support"

export type Product = {
  slug: ProductSlug
  name: string
  headline: string
  summary: string
  description: string
  benefits: { title: string; description: string }[]
  audience: string
  status?: string
  availability: string
  cta: string
  resources: { label: string; href: string; description: string }[]
  related: ProductSlug[]
}

export const products: readonly Product[] = [
  {
    slug: "webs", name: "Webs", headline: "Seu negócio presente na internet.",
    summary: "Sites profissionais, presença no Google e estrutura digital para sua empresa ser encontrada.",
    description: "Desenvolvemos páginas e sites alinhados à identidade do seu negócio, com uma experiência clara no celular e no computador. Também ajudamos a organizar os canais que permitem aos clientes encontrar e entrar em contato com você.",
    benefits: [
      {title: "Sites e landing pages", description: "Apresente seus serviços, localização e canais de contato em um endereço profissional."},
      {title: "Presença no Google", description: "Organize o Perfil da Empresa, informações comerciais e práticas de SEO local."},
      {title: "Infraestrutura digital", description: "Orientação sobre domínio, hospedagem e e-mail profissional conforme a necessidade."},
    ],
    audience: "Comércios locais, profissionais autônomos e pequenas empresas que precisam construir ou melhorar sua presença digital.",
    availability: "Projeto sob demanda. Escopo, prazo e investimento são definidos em conjunto; custos de domínio e hospedagem são avaliados separadamente.",
    cta: "Solicitar orçamento",
    resources: [
      {label: "Sites e landing pages", href: "/servicos/presenca-digital/sites", description: "Desenvolvimento de páginas responsivas."},
      {label: "Perfil da Empresa no Google", href: "/servicos/presenca-digital/google", description: "Configuração e organização do perfil."},
      {label: "SEO local", href: "/servicos/presenca-digital/seo-local", description: "Melhore a qualidade das informações sobre seu negócio."},
      {label: "Domínio e hospedagem", href: "/servicos/presenca-digital/dominios-e-hospedagem", description: "Estrutura para publicar seu site."},
      {label: "E-mail profissional", href: "/servicos/presenca-digital/email-profissional", description: "Comunicação com a identidade da empresa."},
      {label: "Studio Zileide Rocha", href: "/cases/studio-zileide-rocha", description: "Conheça um projeto de presença digital para um negócio local."},
    ], related: ["links", "analytics", "support"],
  },
  {
    slug: "links", name: "Links", headline: "Tudo o que seu cliente precisa, em um só link.",
    summary: "Páginas de contato, links inteligentes e caminhos diretos para WhatsApp, sites, redes sociais e avaliações.",
    description: "Reúna os canais importantes da sua empresa em um endereço organizado, sob medida para seu atendimento. O link também pode direcionar diretamente a uma ação específica, sem exigir que seu cliente navegue por uma página intermediária.",
    benefits: [
      {title: "Página de contato digital", description: "Centralize os canais da empresa em uma página com sua identidade visual."},
      {title: "Direcionamentos inteligentes", description: "Facilite a chegada ao WhatsApp, ao site, a agendamentos ou à avaliação no Google."},
      {title: "Integração com QR e NFC", description: "Use o endereço em materiais físicos e digitais, com destinos configurados conforme o projeto."},
    ],
    audience: "Profissionais, estabelecimentos e equipes que querem compartilhar contatos ou facilitar uma ação do cliente.",
    availability: "Configuração personalizada sob demanda. Atualizações e acompanhamento são definidos no serviço contratado; não é uma plataforma de autoatendimento.",
    cta: "Solicitar orçamento",
    resources: [{label: "Experimente o ADMulti Links", href: "/links", description: "Veja a página de contato digital da própria ADMulti em funcionamento."}],
    related: ["nfc", "analytics", "webs"],
  },
  {
    slug: "nfc", name: "NFC", headline: "Aproxime. Conecte. Compartilhe.",
    summary: "Cartões, plaquinhas e chaveiros inteligentes para aproximar o mundo físico do digital.",
    description: "Uma aproximação em um celular compatível pode abrir um contato, uma página, um canal de atendimento ou um link de avaliação. Estamos validando formatos físicos personalizados para diferentes situações comerciais.",
    benefits: [
      {title: "Cartões profissionais", description: "Compartilhe seu contato e seus canais digitais em uma apresentação presencial."},
      {title: "Plaquinhas de atendimento", description: "Facilite o acesso a avaliações genuínas, informações e agendamentos no estabelecimento."},
      {title: "Acessórios inteligentes", description: "Explore formatos compactos, como chaveiros, para usos personalizados."},
    ],
    audience: "Estabelecimentos, profissionais e equipes que atendem presencialmente e desejam reduzir etapas de acesso aos canais digitais.",
    status: "Em validação",
    availability: "Os produtos físicos estão em fase de protótipo e validação. Ainda não há preço, prazo de lançamento ou disponibilidade de produção regular definidos.",
    cta: "Tenho interesse",
    resources: [
      {label: "Cartões inteligentes NFC", href: "/servicos/presenca-digital/cartoes-nfc", description: "Conheça a proposta de cartão de visita."},
      {label: "Plaquinhas inteligentes NFC", href: "/servicos/presenca-digital/plaquetas-nfc", description: "Conheça as aplicações para estabelecimentos."},
      {label: "Chaveiros inteligentes NFC", href: "/servicos/presenca-digital/chaveiros-nfc", description: "Conheça a proposta de acessório."},
    ], related: ["links", "analytics"],
  },
  {
    slug: "analytics", name: "Analytics", headline: "Entenda como seus links são utilizados.",
    summary: "Acompanhe acessos e interações com indicadores que ajudam a compreender seu atendimento digital.",
    description: "A ADMulti desenvolve uma estrutura de monitoramento dos links e páginas gerenciados no seu ecossistema. A proposta é transformar eventos de acesso e interação em informações úteis para entender o desempenho de diferentes canais.",
    benefits: [
      {title: "Acessos por origem", description: "Compare aberturas por QR Code ou NFC quando cada peça possui um endereço identificado."},
      {title: "Interações com links", description: "Acompanhe cliques nos botões das páginas de Links instrumentadas, sem confundir cliques com vendas."},
      {title: "Indicadores agregados", description: "Visualize tendências sem expor a identidade de visitantes. O acesso administrativo é restrito."},
    ],
    audience: "Empresas que utilizam links inteligentes e querem entender quais canais ou materiais geram mais interações.",
    status: "Em evolução",
    availability: "A infraestrutura inicial já é utilizada internamente pela ADMulti. A oferta comercial e o acesso individualizado por cliente ainda estão em definição. Não identificamos pessoas nem garantimos conversões.",
    cta: "Conversar sobre Analytics",
    resources: [{label: "ADMulti Links", href: "/servicos/links", description: "Conheça uma das soluções que integra o monitoramento."}, {label: "ADMulti NFC", href: "/servicos/nfc", description: "Entenda como peças identificadas podem integrar os acessos."}, {label: "Privacidade e métricas", href: "/privacidade", description: "Entenda o funcionamento da coleta própria e as opções de preferência."}],
    related: ["links", "nfc", "webs"],
  },
  {
    slug: "support", name: "Support", headline: "Tecnologia do dia a dia, sem complicação.",
    summary: "Orientação e suporte para ferramentas, dispositivos e rotinas digitais da sua empresa.",
    description: "Ajudamos pessoas e pequenos negócios a resolver dificuldades comuns com tecnologia, organizar ferramentas e aprender a utilizá-las com mais autonomia. O atendimento é avaliado de acordo com a necessidade e a complexidade.",
    benefits: [
      {title: "Computadores e dispositivos", description: "Orientação em Windows, Android, configurações básicas e impressão."},
      {title: "Ferramentas digitais", description: "Auxílio no uso de Canva, arquivos, aplicações e recursos de produtividade."},
      {title: "Organização e boas práticas", description: "Orientação para rotinas digitais, armazenamento e uso mais seguro das ferramentas."},
    ],
    audience: "Profissionais e pequenos negócios que precisam de ajuda pontual ou orientação para lidar com tecnologia.",
    availability: "Atendimento sob demanda, com escopo e formato combinados antes da contratação. Reparos especializados ou serviços fora do escopo são avaliados à parte.",
    cta: "Solicitar atendimento",
    resources: [], related: ["webs", "links"],
  },
]

export const productPath = (slug: ProductSlug) => `/servicos/${slug}`
export const findProduct = (slug: string): Product | undefined => products.find(product => product.slug === slug)

export function productWhatsApp(product: Product) {
  const message = `Olá! Gostaria de saber mais sobre o ADMulti ${product.name}. ${product.slug === "nfc" ? "Tenho interesse em conhecer a proposta e a fase de validação." : "Podemos conversar sobre as necessidades do meu negócio?"}`
  return `https://wa.me/5511994474997?text=${encodeURIComponent(message)}`
}
