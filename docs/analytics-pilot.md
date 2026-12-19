# ADMulti Analytics — coleta piloto

## Escopo

Este código implementa a primeira etapa da integração com ADMulti Links. A coleta própria permanece desativada sem as variáveis privadas da conexão. O Analytics existente da Vercel permanece independente. Nenhuma implantação de produção deve ativar a coleta antes dos testes de armazenamento, acesso, retenção, privacidade e limites operacionais.

| Endereço | Destino | Origem atribuída |
|---|---|---|
| `/c/adm-001` (QR existente) | Página comercial `/` | QR |
| `/links` (NFC existente e URL compartilhada) | ADMulti Links | Desconhecida |
| `/c/adm-001/nfc` | ADMulti Links | NFC |
| `/c/adm-001/qr` | Página comercial | QR |
| `/studiozileiderocha/links` (endereço existente) | Avaliação Google diretamente | Desconhecida |
| `/c/szr-google-001/nfc` | Avaliação Google diretamente | NFC |
| `/c/szr-google-001/qr` | Avaliação Google diretamente | QR |

Os dois identificadores são os identificadores iniciais de referência. Um lote reutilizando o mesmo URL compartilha o mesmo identificador; cada peça física precisará receber um código distinto quando for cadastrada em escala. A origem é atribuída ao endereço solicitado, que também pode ser compartilhado manualmente. A gravação de uma nova URL NFC e a impressão de QR diferentes só devem ocorrer após a homologação. Endereços antigos continuam válidos.

Eventos: abertura de redirecionador, visualização de seção e clique em um dos botões da página Links (WhatsApp, serviços, portfólio, contato vCard ou logo/página inicial). Aberturas de redirecionadores e visualizações são métricas distintas; não somá-las para estimar visitantes. Clicar no Google ou WhatsApp não confirma publicação de avaliação nem envio de mensagem. Resultado de provedores externos só pode ser confirmado por meios autorizados próprios.

A jornada só é associada por UUID aleatório, após escolha voluntária, na aba atual e com expiração por inatividade de 30 minutos. A opção de desativação usa cookie de preferência e elimina a sessão local. Métricas básicas por peça, origem, ação, sessão opcional, país e tipo de dispositivo não abrangem nomes, IPs, URLs de referência, conteúdo digitado ou identificação entre dispositivos. O opt-out próprio é independente das métricas da Vercel já instaladas e não afeta provedores externos.

## Banco dedicado

1. Provisionar um projeto Supabase dedicado exclusivamente à ADMulti e verificar o plano/custos. Não reaproveitar a base CinemaClube.
2. Aplicar `db/001_admulti_analytics.sql` no projeto dedicado e habilitar a Data API. Verificar que as funções anon e authenticated não conseguem acessar os registros e que a chave de servidor pode inserir e ler.
3. Aplicar `db/002_analytics_retention.sql` e conferir o agendamento diário. A retenção inicial proposta é 90 dias para eventos. Não publicar a coleta sem confirmar a rotina.
4. Implantar a função Edge `admulti-ingest` com autenticação própria, substituindo o marcador __INGEST_TOKEN_SHA256__ apenas na implantação pelo hash SHA-256 de um token aleatório dedicado de 256 bits. A função usa a chave de servidor disponível no ambiente interno do Supabase; ela nunca sai do Supabase.
5. Configurar **somente no ambiente de prévia da branch de analytics** e redeployar:
   - `ADMULTI_ANALYTICS_SUPABASE_URL` (URL HTTPS do projeto)
   - `ADMULTI_ANALYTICS_INGEST_TOKEN` (token dedicado de 64 caracteres hexadecimais, utilizar variável sensível)
   - `ADMULTI_ANALYTICS_ENABLED=true`
   
Não adicionar chaves ao Git, variáveis NEXT_PUBLIC, páginas, logs ou prompts. A aplicação registra falhas sem expor o corpo de erros ou credenciais. Escrita de redirecionamentos em segundo plano possui tempo de operação limitado; falha na escrita não altera o redirecionamento. A API rejeita origem cruzada, tipos e tamanho não permitidos. Filtros básicos de automação não eliminam todo tráfego inválido. Antes de ativar em produção, configurar limites contra abuso de endpoints públicos e revisar o aviso de privacidade e os mecanismos de retenção. Para desligar a coleta, definir `ADMULTI_ANALYTICS_ENABLED=false` e redeployar; as rotas continuam funcionando.

## Validação

`node --experimental-strip-types --test tests/analytics-model.test.mjs` (Node 22.18+; Node 24 recomendado).

Na prévia, verificar:
- QR antigo -> home; NFC novo -> /links; endereços do Studio -> avaliação Google (307 direto); caminhos de peça/origem inválidos -> 404.
- HEAD, DNT, GPC, opt-out, pré-carregamentos e origin cruzada não escrevem registros.
- Abrir Links e clicar cada ação. Confirmar os dados na tabela e ausência de session_id antes da autorização.
- Autorizar a sequência na página, repetir navegação, verificar que as ações daquela aba compartilham o UUID; desligar a coleta e verificar a interrupção.
- Simular falha de armazenamento; redirects e links continuam funcionando, a API responde 503.
- Verificar que a saída do Google e WhatsApp não solicita permissões adicionais.

Consulta administrativa (SQL, apenas por usuário autorizado):

```sql
select day, piece, channel, kind, action, sum(event_count) as events
from public.admulti_analytics_daily
group by 1,2,3,4,5
order by day desc, events desc;
```

Para sessões, contar UUIDs distintos na tabela no período, não somar os distintos das linhas agrupadas do resumo. Nenhum painel externo de clientes está incluído nesta etapa.
