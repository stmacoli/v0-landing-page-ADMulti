# ADMulti Analytics — painel administrativo piloto

Rota: `/admin/analytics` (não indexável). A prévia é exclusiva da branch de analytics.
O painel apresenta totais distintos de redirecionamentos, visualizações, cliques e sessões autorizadas; filtros 7/30/90 dias, peça e canal; séries por dia em São Paulo, dispositivos e ações.

## Acesso
1. Configure o projeto ADMulti dedicado, com Supabase Auth e e-mail/senha.
2. Crie a conta administrativa no painel Auth do Supabase (não envie a senha pelo chat e não a grave no código).
3. Confirme o UUID da conta criada e acrescente-o à tabela `admulti_private.analytics_admins` somente após aprovação da identidade. A permissão temporária expira por padrão em duas horas (migração 004). Autorizações permanentes exigem senha forte, sessões antigas revogadas e confirmação explícita. Nenhum usuário possui acesso por padrão; autenticação sem autorização não concede acesso.
4. Configure apenas na prévia: `ADMULTI_DASHBOARD_ENABLED=true`, `ADMULTI_DASHBOARD_PUBLISHABLE_KEY` com a chave publicável moderna do projeto, além da URL Supabase já configurada. Não use chave de serviço.
5. As sessões do painel duram até 30 minutos, cookie HTTP-only, Secure, SameSite=Strict. Não há renovação automática nem cadastro público no painel. Para revogar acesso, remova a entrada de autorização via administração do banco após confirmação.
6. Antes de publicar, valide login com conta autorizada e com conta sem inscrição na lista, expiração, logout e filtros. Não exponha eventos brutos nem permita cadastro automático de administradores.

## Testes e métricas
A tabela piloto contém eventos de teste, não atividade comercial. Não a use para relatórios de clientes. A publicação deverá incluir separação explícita entre ambientes, proteção de abuso e validação de interação real. A credencial de ingestão permanece exclusiva da prévia.
