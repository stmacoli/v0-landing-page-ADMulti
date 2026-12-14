# ADMulti Comercial v0.3 — prévia do formulário
- Rota: /orcamento/ (Next.js / Vercel preview, branch derivada de design/admulti-identidade-visual).
- Seleção múltipla, perguntas condicionais, contato, descrição, faixa de investimento, prazo, ciência de aviso e revisão local.
- Sem backend, POST, e-mail, localStorage ou protocolo. Não coleta dados em ambiente de demonstração. Não contém custos, credenciais ou IDs da planilha. Robots noindex até publicação final.
- Navegação e CTA incluídos apenas na branch. Não fazer merge antes de validar layout e decidir publicação.
- Testes: `node --experimental-strip-types --test lib/quote-draft.test.ts`; `pnpm build`; conferir mobile 320/390px, desktop, teclado, tema escuro, campos condicionais, limpeza, revisão e ausência de requisições com dados.
- v0.4: criar API segura no servidor, compatível com a hospedagem definitiva, validar novamente os dados no servidor, usar escrita restrita em Solicitações do site (A:M), gerar protocolo imutável, idempotência, limite de requisições, anti-spam e aviso de privacidade real; evitar fórmulas injetadas usando escrita RAW. Nunca expor credenciais ou custos. Aprovar política de retenção antes de receber dados reais.
- Não altera preços nem PDFs.

Identidade visual: utiliza os tokens globais da landing page ADMulti, incluindo #750097, Space Grotesk e Inter, e reutiliza Header e Footer.
