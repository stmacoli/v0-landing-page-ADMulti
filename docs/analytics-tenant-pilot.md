# ADMulti Analytics — piloto multiempresa

- Cliente interno ADM-0001: ADMulti. Cadastro e associação por tabela privada de empresas e membros, sem nova senha ou usuário.
- A área `/cliente/analytics` está limitada ao piloto. Login com a conta corporativa já autorizada. Sessões separadas da área administrativa geral e leitura agregada exclusivamente por RPC, com validação do usuário, empresa, sessão e filtros.
- O banco deriva a empresa dos registros de peças. O cartão adm-001 e as rotas monitoradas do site institucional sem peça são da ADMulti. Os registros do Studio permanecem fora desse cliente; a placa não foi alterada.
- Os eventos individuais, permissões existentes, retenção de 90 dias, limites de coleta e separação produção/prévia permanecem. Sem chaves de serviço no portal.
- O painel mostra aberturas de links por peça, visitas das páginas já monitoradas, cliques no ADMulti Links, sessões consentidas, dias, ações, dispositivos e origens. Acesso não equivale a pessoa única nem leitura física confirmada. O site ainda não monitora todas as rotas, cliques ou conversões.
- Google Search Console, Google Analytics 4, Google Business Profile e Instagram aparecem como não conectados. Implementar conectores com autorização e escopo de empresa é uma etapa distinta.
- Próximo cliente será cadastrado separadamente. Antes de captar visitas em sites externos, introduzir origem de site verificada no coletor, ampliar catálogo de peças no produto e selecionar empresa pelas associações autorizadas. Não reutilizar a atribuição padrão de site da ADMulti.
- Migração aditiva em `supabase/migrations/20261219193651_admulti_analytics_tenant_foundation.sql`. Aplicar no projeto dedicado ADMulti Analytics antes do deploy. Se necessário, reverter apenas o deploy sem excluir eventos ou tabelas.
- Versão 20261219193651 confirmada no histórico remoto; as cinco migrações anteriores estão em `db/`. Não executar `supabase db push` sem reconciliar antes o histórico anterior.
- Validação: 40 testes de aplicação, build local e testes de autorização em PostgreSQL local com duas empresas fictícias. No banco real, consulta agregada, sessão ausente, empresa inexistente, peça de outra empresa e leitura direta foram verificados sem inserir eventos de teste.
