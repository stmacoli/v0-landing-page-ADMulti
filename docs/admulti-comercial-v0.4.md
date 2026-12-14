# ADMulti Comercial v0.4 — integração de orçamento

## Situação
Código preparado na branch de preview. NÃO habilitar coleta real antes de validar e aprovar o aviso de privacidade e a política de retenção. Nenhuma credencial deve ser colocada no GitHub ou em NEXT_PUBLIC_.

## Configuração manual necessária (uma vez)
1. Na planilha comercial privada, abrir Extensões > Apps Script. Copiar o conteúdo de `integrations/apps-script/Code.gs`.
2. Em Serviços, adicionar Google Sheets API (Sheets v4). Nas configurações do projeto, definir fuso America/Sao_Paulo.
3. Gerar um segredo aleatório de pelo menos 32 bytes (ex.: gerenciador de senhas). Em Propriedades do script, definir QUOTE_SHARED_SECRET e QUOTE_SHEET_ID (ID da planilha comercial). Não colar segredo em chat ou commit.
4. Implantar como aplicativo da Web, executando como proprietário, acesso 'Qualquer pessoa' (somente se permitido pela conta). O endpoint aceita exclusivamente payload HMAC válido, com prazo curto e trava de concorrência. Se a conta não permitir essa opção, não contornar políticas; usar outro mecanismo autorizado. Copiar URL /exec.
5. Em Vercel > projeto v0-landing-page-adm-ulti > Settings > Environment Variables, adicionar QUOTE_SHARED_SECRET e QUOTE_SCRIPT_URL somente ao Preview da branch feat/admulti-comercial-v0.3. Marcar segredo como sensível quando disponível. Não mudar produção. Definir QUOTE_INTAKE_ENABLED=1 somente para teste controlado depois de revisar o aviso. Redeploy.
6. Testar com dados fictícios, incluindo empresa vazia, responsável vazio, repetição do mesmo UUID, tentativas excessivas, erro de rede e valor começando com '='. Conferir linha A:M e fórmulas P:Q, status Nova, protocolo e dashboard. Remover só registros fictícios identificados, incluindo metadados T:V.

## Contrato
POST /api/orcamentos no mesmo domínio. JSON {requestId,draft,websiteTrap}. Sucesso confirmado pelo Apps Script: {protocol}. Sem autenticação pública do cliente, sem preço, sem envio de e-mail. Erros não contêm dados internos. UUID por revisão; reenvio sem alteração reutiliza o UUID. As chaves técnicas T:V são privadas e não devem ser exportadas. Protocolo sequencial por ano sob LockService, capacidade inicial 500 linhas; falha explícita quando cheia. Limite inicial 5 por origem/hora e 40 globais/hora; pseudônimo HMAC diário da origem, sem IP bruto na planilha. Limites não substituem WAF/CAPTCHA em produção. A política de retenção e limpeza de metadados deve ser definida antes da abertura pública; não apagar protocolos nem chaves de requisições ainda no prazo de reenvio. Não editar simultaneamente as linhas de entrada durante testes. Fórmulas e custos ficam no Sheets; não são retornados.
