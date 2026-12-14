export const services = [
  { id: 'site', label: 'Sites e landing pages', description: 'Presença digital e páginas comerciais.' },
  { id: 'nfc', label: 'Produtos NFC', description: 'Cartões, chaveiros e plaquetas.' },
  { id: 'email', label: 'E-mail profissional', description: 'Configuração e organização de contas.' },
  { id: 'google', label: 'Google e presença digital', description: 'Perfil da Empresa e produtividade.' },
  { id: 'automation', label: 'Automação de processos', description: 'Integrações e rotinas inteligentes.' },
  { id: 'data', label: 'Planilhas e relatórios', description: 'Dados, indicadores e controle operacional.' },
  { id: 'systems', label: 'Sistemas personalizados', description: 'Aplicações e ferramentas de trabalho.' },
  { id: 'consulting', label: 'Consultoria e suporte', description: 'Diagnóstico, organização e tecnologia.' },
] as const
export type ServiceId = typeof services[number]['id']
export const budgets = ['Até R$ 300', 'R$ 300 a R$ 1.000', 'R$ 1.000 a R$ 3.000', 'Acima de R$ 3.000', 'Não definido'] as const
export type QuoteDraft = {
  company: string; contact: string; email: string; whatsapp: string;
  services: ServiceId[]; details: string; budget: string; deadline: string;
  privacyAcknowledged: boolean; nfcQuantity?: string; nfcFormat?: string; nfcPurpose?: string;
  websiteType?: string; websiteExisting?: string; emailAccounts?: string;
  workflow?: string; digitalGoal?: string; dataSource?: string;
}
export function validateDraft(draft: QuoteDraft): string[] {
  const errors: string[] = []
  if (!draft.services.length || draft.services.some(id => !services.some(s => s.id === id))) errors.push('Selecione ao menos uma solução válida.')
  if (!draft.company.trim()) errors.push('Informe o nome da empresa ou do profissional.')
  if (!draft.contact.trim()) errors.push('Informe seu nome.')
  if (!draft.email.trim() && !draft.whatsapp.trim()) errors.push('Informe um e-mail ou WhatsApp.')
  if (draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) errors.push('Confira o endereço de e-mail.')
  if (draft.whatsapp.trim() && (!/^[+\d()\s.-]+$/.test(draft.whatsapp) || !/^\d{10,15}$/.test(draft.whatsapp.replace(/\D/g, '')))) errors.push('Confira o telefone, incluindo DDD.')
  if (!draft.details.trim()) errors.push('Descreva brevemente sua necessidade.')
  if (draft.services.includes('nfc') && (!draft.nfcQuantity || !/^\d+$/.test(draft.nfcQuantity) || Number(draft.nfcQuantity) < 1 || Number(draft.nfcQuantity) > 100000)) errors.push('Informe uma quantidade NFC entre 1 e 100.000.')
  if (!draft.privacyAcknowledged) errors.push('Confirme a ciência do aviso de privacidade desta prévia.')
  return errors
}
export function selectedDetails(draft: QuoteDraft): [string, string][] {
  const fields: [ServiceId, string, string | undefined][] = [
    ['nfc', 'Quantidade NFC', draft.nfcQuantity], ['nfc', 'Formato NFC', draft.nfcFormat], ['nfc', 'Finalidade NFC', draft.nfcPurpose],
    ['site', 'Tipo de site', draft.websiteType], ['site', 'Site atual', draft.websiteExisting],
    ['email', 'Quantidade de contas', draft.emailAccounts], ['automation', 'Processo a automatizar', draft.workflow],
    ['systems', 'Processo / sistema', draft.services.includes('automation') ? undefined : draft.workflow],
    ['google', 'Objetivo digital', draft.digitalGoal], ['data', 'Fonte dos dados', draft.dataSource],
  ]
  return fields.filter(([id, , value]) => draft.services.includes(id) && !!value?.trim()).map(([, label, value]) => [label, value!.trim()])
}
