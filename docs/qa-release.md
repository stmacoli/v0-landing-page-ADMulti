# ADMulti — QA de publicação (etapa 8)

Data: 19/12/2026. Baseline de produção: `62cf2fa60fd3869b8be6ec06ee0471d5223c4032`. A etapa 8 é uma validação de regressão, não uma mudança de identidade visual, rotas comerciais ou infraestrutura.

## Repetir a cada release

1. `npm ci` (Node 24, igual ao ambiente de publicação).
2. `npm run check` — TypeScript e testes automatizados.
3. `npm audit` — analisar alertas e corrigir os aplicáveis; não aplicar atualizações forçadas sem revisão.
4. `npm run build` — executa os testes no prebuild e valida TypeScript no build. Falhas impedem a publicação pelo fluxo padrão.
5. Validar a prévia antes de integrar à main; depois da integração, confirmar na Vercel que o domínio oficial aponta para o commit aprovado e revisar os logs.
6. Conferir o sitemap e as páginas indexáveis (200, título/descrição únicos, canônicas no domínio oficial, um H1 por página), rotas de 404, navegação, links internos e destinos de contato. Conferir a página `/links` separadamente do produto `/servicos/links`.
7. Testar os redirecionadores NFC/QR com `HEAD` (307, destino previsto e `Cache-Control: no-store`) e os identificadores inválidos (404). Não gerar cliques ou avaliações artificiais.
8. Testar privacidade e preferências no navegador. Visitantes sem sessão devem ver somente o login de `/admin/analytics`, com `noindex`, cache privado e enquadramento bloqueado. Testar com uma conta autorizada apenas quando disponível, sem expor credenciais nem inserir eventos artificiais em produção.
9. Conferir acesso restrito aos registros do Supabase, separação de prévia e produção, rotina de retenção e alertas de segurança. Validar em telefone real a leitura das peças físicas e a abertura dos aplicativos externos.

## Evidências da revisão de 19/12

- 21/21 páginas do sitemap: HTTP 200, um H1 cada, 21 títulos/descrições únicos; canônicas correspondentes. 51 destinos internos/âncoras verificados na primeira varredura, mais o detalhe técnico legado do case (HTTP 200). Não há âncoras quebradas no conjunto auditado.
- Cinco produtos, oito soluções de presença digital, case Studio Zileide Rocha, contato, página Links, vCard e imagem de compartilhamento respondem. Links comerciais de WhatsApp usam o número oficial (11) 99447-4997.
- Seis redirecionadores existentes respondem 307 para os destinos esperados; dois identificadores/canais inválidos devolvem 404. O legado `/projetos/` redireciona ao portfólio.
- `/links` é noindex; painel anônimo mostra formulário de login e não expõe dados; rota de troca temporária de senha não está habilitada em produção. Requisições cross-origin à API de métricas e ao login devolvem 403; opt-out no endpoint devolve 204 sem evento. As tabelas privadas e eventos não permitem leitura direta por anon/authenticated, e a RPC de resumo restringe as permissões e checa autorização. A retenção de 90 dias tem job ativo. Prévia e produção têm eventos separados.
- Navegação real no Chrome desktop: inicial → NFC → Links, preferência de métricas desativada durante o teste e restaurada depois. Sem erro de aplicação observado nessa jornada. Não foram enviados WhatsApp/e-mails, nem postadas avaliações. Testes de desempenho/mobile da etapa 7 são referência anterior, não substituem um ensaio em telefone físico.
- A compilação estava ignorando erros de TypeScript; um arquivo de server actions de login/logout obsoleto e sem referências gerava três erros. Removido, preservando a rota ativa de sessão. A checagem TypeScript passa novamente e o build não ignora erros.
- O audit detectou vulnerabilidade alta em `zod`, dependência direta não usada por fonte/testes. Removida com lockfile atualizado; audit subsequente não relatou vulnerabilidades.
- Pendências não bloqueantes nesta revisão: verificar login autenticado em dispositivo do administrador (sem usar ou transmitir senha no QA), testar tags físicas, importação do vCard no celular e aplicativos externos. A proteção nativa contra senhas vazadas do Supabase requer plano Pro ou superior; nenhum upgrade autorizado. O script histórico `lint` não tem ESLint configurado e exige etapa própria de padronização; `check` é a validação suportada pela release.
