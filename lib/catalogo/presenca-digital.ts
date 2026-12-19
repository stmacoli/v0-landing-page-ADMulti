export type Status = "sob-demanda" | "em-validacao"

type Solucao = {
  slug: string
  nome: string
  resumo: string
  descricao: string
  beneficios: string[]
  status: Status
  icone: "map" | "globe" | "server" | "mail" | "search" | "card" | "stand" | "key"
}

export const categoria = {
  slug: "presenca-digital",
  nome: "Presença digital",
  descricao: "Conecte sua empresa aos clientes, fortaleça sua marca e facilite o acesso aos seus serviços.",
  href: "/servicos/presenca-digital",
}

export const solucoes: Solucao[] = [
  {
    slug: "google",
    nome: "Perfil da Empresa no Google",
    resumo: "Organize a presença do seu negócio na Busca do Google e no Maps.",
    descricao: "Ajudamos a configurar, revisar e manter as informações do seu estabelecimento no Perfil da Empresa no Google, de acordo com a sua realidade e as regras da plataforma.",
    beneficios: ["Configuração e revisão dos dados do negócio", "Organização de categorias, horários, fotos e links", "Orientação para avaliações genuínas e acompanhamento do perfil"],
    status: "sob-demanda", icone: "map",
  },
  {
    slug: "sites",
    nome: "Sites e landing pages",
    resumo: "Uma página profissional para apresentar seus serviços e facilitar o contato.",
    descricao: "Desenvolvemos sites e páginas comerciais responsivas, com identidade visual, informações claras e caminhos diretos para que seus clientes encontrem o que precisam.",
    beneficios: ["Layout adaptado à identidade do negócio", "Navegação responsiva para celular e computador", "Integração com canais de contato e agendamento conforme o projeto"],
    status: "sob-demanda", icone: "globe",
  },
  {
    slug: "dominios-e-hospedagem",
    nome: "Domínios e hospedagem",
    resumo: "Estruture o endereço e a publicação do seu site.",
    descricao: "Orientamos a escolha, configuração e organização de domínio e hospedagem, considerando as necessidades do seu site e os custos dos fornecedores.",
    beneficios: ["Orientação na escolha do domínio", "Configuração de DNS e publicação", "Organização de acessos e orientações de renovação"],
    status: "sob-demanda", icone: "server",
  },
  {
    slug: "email-profissional",
    nome: "E-mail profissional",
    resumo: "Comunicação comercial com o domínio e a identidade da sua empresa.",
    descricao: "Ajudamos a configurar contas de e-mail profissionais, assinaturas e rotinas básicas de organização da comunicação empresarial.",
    beneficios: ["Configuração de contas com domínio próprio", "Assinatura de e-mail com identidade visual", "Orientação sobre uso, organização e autenticação do domínio"],
    status: "sob-demanda", icone: "mail",
  },
  {
    slug: "seo-local",
    nome: "SEO local",
    resumo: "Melhore a qualidade das informações que ajudam clientes da região a encontrar seu negócio.",
    descricao: "Trabalhamos a organização das informações locais, a estrutura das páginas e a consistência da presença digital. O trabalho não inclui garantia de posição ou resultados de busca.",
    beneficios: ["Diagnóstico de presença digital local", "Revisão de conteúdo, estrutura e informações do negócio", "Orientação e acompanhamento conforme o escopo contratado"],
    status: "sob-demanda", icone: "search",
  },
  {
    slug: "cartoes-nfc",
    nome: "Cartões inteligentes NFC",
    resumo: "Compartilhe contatos, sites e canais de atendimento por aproximação.",
    descricao: "Estamos validando cartões físicos personalizados com NFC, para facilitar o acesso a um endereço digital, contato profissional, WhatsApp ou portfólio em celulares compatíveis.",
    beneficios: ["Compartilhamento de uma página de contato digital", "Acesso rápido ao site, portfólio ou WhatsApp", "Personalização conforme o modelo e a viabilidade técnica"],
    status: "em-validacao", icone: "card",
  },
  {
    slug: "plaquetas-nfc",
    nome: "Plaquetas inteligentes NFC",
    resumo: "Facilite o acesso a avaliações, agendamentos e informações no estabelecimento.",
    descricao: "Estamos estudando dispositivos para balcões e ambientes físicos que direcionam clientes a páginas digitais por aproximação. As avaliações devem ser voluntárias, sem seleção ou incentivo indevido.",
    beneficios: ["Acesso à página de avaliações do Google", "Links para agendamento, cardápios ou informações", "Aplicações para pontos de atendimento físico"],
    status: "em-validacao", icone: "stand",
  },
  {
    slug: "chaveiros-nfc",
    nome: "Chaveiros inteligentes NFC",
    resumo: "Leve um link digital personalizado em um acessório compacto.",
    descricao: "Estamos validando modelos de chaveiros NFC para compartilhar páginas de contato, informações comerciais e links personalizados em celulares compatíveis.",
    beneficios: ["Acesso a links comerciais ou profissionais", "Formato compacto para uso cotidiano", "Personalização em estudo"],
    status: "em-validacao", icone: "key",
  },
]

export function buscarSolucao(slug: string) {
  return solucoes.find(solucao => solucao.slug === slug)
}

export function mensagemWhatsapp(solucao: Solucao) {
  const texto = solucao.status === "em-validacao"
    ? "Olá! Tenho interesse em conhecer " + solucao.nome + " da ADMulti e gostaria de saber mais sobre a fase de validação."
    : "Olá! Gostaria de conversar sobre " + solucao.nome + " da ADMulti e solicitar um orçamento."
  return "https://wa.me/5511994474997?text=" + encodeURIComponent(texto)
}
