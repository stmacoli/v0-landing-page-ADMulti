# ADMulti Comercial — v0.5 | Notificações por e-mail

## Arquitetura
A solicitação é gravada primeiro; a mesma operação atômica inicializa W:X como Pendente (ou Não aplicável quando não há e-mail). Um acionador de tempo do Apps Script processa a fila a cada cinco minutos, usando a API oficial Hostinger Mail HTTPS. Nenhum e-mail é enviado dentro da resposta HTTP de orçamento. A fila preserva o protocolo e as fórmulas da planilha. O registro SOL-2026-0001 da v0.4 permanece sem fila, não será reenviado.

Remetente: caixa contato@admulti.com.br. Aviso interno com protocolo, contatos, serviços, investimento e prazo. Confirmação ao cliente com protocolo e soluções, sem proposta de preço. HTML usa paleta oficial e escapa campos fornecidos pelo usuário.

## Configuração controlada
1. No hPanel/Webmail Hostinger, Agentic Mail > API > Create API token. Nome: ADMulti Comercial v0.5. Selected mailboxes: contato@admulti.com.br. Copiar o token diretamente para o Apps Script, jamais para chat/GitHub. O token dá acesso amplo à caixa selecionada; avaliar caixa exclusiva antes da operação pública.
2. No projeto Apps Script ADMulti — API Comercial, substituir o arquivo Código.gs integralmente pela versão v0.5 de integrations/apps-script/Code.gs. Manter Sheets v4 e propriedades QUOTE_SHARED_SECRET, QUOTE_SHEET_ID existentes.
3. Em Propriedades do script, adicionar HOSTINGER_MAIL_API_TOKEN (token), HOSTINGER_MAILBOX_ID (ID da caixa retornado pela integração ou hPanel), QUOTE_EMAIL_MODE=test. Em test, ambos os envios vão apenas para contato@admulti.com.br. Não ativar live enquanto o site está em preview.
4. Salvar. Selecionar instalarNotificacoes no editor e executar; conferir e autorizar acesso a requisições externas, planilha e acionadores. Confirmar um único acionador processarNotificacoes a cada 5 min.
5. Implantar > Gerenciar implantações > edição da implantação atual > Nova versão > Implantar. Manter URL /exec, executar como proprietário, acesso Qualquer pessoa; HMAC continua obrigatório para intake. Se o Google solicitar, revisar e autorizar novas permissões.
6. Usar formulário da branch de preview com dados fictícios; conferir protocolo, W:X, caixa de entrada/Enviados. Sem e-mail do cliente, X será Não aplicável. Para teste imediato, executar processarNotificacoes manualmente.
7. Somente depois da revisão e aprovação de privacidade, limites, antiabuso, destinatários, SPF/DKIM/DMARC, retenção e uso comercial da infraestrutura, considerar QUOTE_EMAIL_MODE=live. Retirar ou definir off para pausar a fila; pausarNotificacoes remove o acionador. Não usar live em testes.

## Estados
Pendente, Processando, Teste aceito, Aceito, Não aplicável, Cancelado, Revisar. HTTP 204 significa aceitação pela API, não garantia de entrega. Falhas ou timeout não impedem o orçamento de ser registrado. Não reenviar automaticamente após erro ou estado ambíguo; conferir Enviados pelo protocolo e obter autorização para recolocar em Pendente. Se um processo for interrompido, status Processando antigo passa a Revisar. Não editar/ordenar linhas enquanto o processador estiver executando. Não expor W:AB ao cliente. Testes anteriores não são disparados automaticamente.
