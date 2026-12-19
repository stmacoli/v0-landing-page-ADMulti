# Arquitetura de navegação — ADMulti

## Endereços comerciais

- / — entrada institucional, com as cinco ofertas e o case comercial.
- /servicos — catálogo; /servicos/{webs,links,nfc,analytics,support} — páginas dos produtos.
- /cases — trabalhos para clientes; /cases/studio-zileide-rocha — resumo comercial de um site publicado.
- /sobre — propósito e processo.
- /contato — WhatsApp e e-mail, sem novo formulário de dados.
- /privacidade — aviso da coleta própria e acesso às preferências existentes.

## Endereços independentes preservados

- /portfolio/ e /portfolio/projetos/... — portfólio profissional, técnico, pessoal e experimental.
- /projetos/:path* — compatibilidade por redirecionamento já existente, sem trocar o destino.
- /servicos/presenca-digital e respectivos subendereços — catálogo anterior.
- /#servicos, /#projetos, /#sobre, /#contato, /#como-trabalhamos — âncoras existentes.
- /links, /admulti.vcf, /c/adm-001, /c/[piece]/[channel], /studiozileiderocha/links — links físicos e digitais existentes.
- /admin/analytics e suas subrotas — administração restrita, sem link na navegação comercial.

A nova arquitetura não altera a instrumentação, o banco, autenticação, rotas de redirecionamento ou configuração de segurança. As novas rotas institucionais (/cases, /sobre, /contato, /privacidade) não integram a lista de seções da coleta própria atual; sua inclusão exige uma etapa específica de Analytics. O site usa as métricas independentes da Vercel conforme a configuração existente.

O resumo comercial do Studio reutiliza fatos e uma captura já publicados no portfólio; não afirma resultados comerciais não medidos. Os demais projetos continuam acessíveis no portfólio e não são apresentados como trabalhos de clientes.
