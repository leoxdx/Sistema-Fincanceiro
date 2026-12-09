# Lumina — Gestão Financeira & Estoque para Clínicas

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)](https://supabase.com/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel)](https://sistema-fincanceiro.vercel.app/)

### 🔗 [Abrir a demo → sistema-fincanceiro.vercel.app](https://sistema-fincanceiro.vercel.app/)

Clique em **"Entrar como Demo"** na tela de login (1 clique) ou use `demo@demo.com` / `demo123`.

> ⚠️ A demo usa um **banco isolado com dados fictícios**, separado do banco da clínica real. Os dados podem ser resetados a qualquer momento.

---

## Problema → Solução → Resultado

**Problema.** Em uma clínica odontológica real, o financeiro era controlado em planilhas manuais. No fim do mês, alguém precisava juntar os pagamentos (Pix, cartão, boleto, dinheiro) e as despesas para mandar ao contador, um trabalho repetitivo e sujeito a erro. Também não havia visibilidade do estoque: um material só era reposto quando acabava.

**Solução.** Construí o Lumina, uma aplicação web full stack que centraliza pagamentos por paciente, despesas e estoque de materiais. Ela gera o fechamento mensal em Excel com um clique e avisa quando um material chega ao estoque mínimo.

**Resultado.**
- **Em produção na clínica:** o sistema substituiu as planilhas e o fechamento mensal passou a ser um arquivo `.xlsx` exportado direto do sistema, pronto para o contador.
- **Nesta demo:** o mesmo código rodando com dados fictícios (8 pacientes, 6 meses de pagamentos e despesas, 8 materiais e 16 movimentações de estoque), sem nenhuma informação real.

## Principais funcionalidades

- 📊 **Dashboard** com receita, despesas e lucro, e gráfico de fluxo de caixa mensal
- 🧑‍⚕️ **Pacientes e pagamentos** por método (Pix, crédito, débito, boleto, dinheiro)
- 💸 **Despesas** com filtros por mês e ano
- 📦 **Estoque** com alertas de estoque baixo/esgotado e histórico de entradas e saídas
- 📤 **Exportação Excel `.xlsx`**, com fechamento completo ou sem os pagamentos em dinheiro
- ♿ **Acessibilidade WCAG AA**: contraste, navegação por teclado e componentes Radix

## Por que essa arquitetura?

- **Next.js App Router full stack:** UI e API (`app/api/*`) no mesmo projeto e no mesmo deploy na Vercel. Para um sistema de uma clínica, isso evita manter um back-end separado.
- **TypeScript + Zod:** os tipos vão do banco até o componente, e cada entrada da API é validada no servidor.
- **Prisma + PostgreSQL (Supabase):** o domínio é relacional (paciente → pagamentos, material → movimentações). O Prisma dá schema versionado e queries tipadas, e o Supabase entrega um Postgres gerenciado com pooling.
- **ExcelJS no servidor:** a planilha é gerada na API com os dados consolidados, então o navegador não precisa carregar todos os registros e a formatação fica igual para o contador.

## O que eu faria com 10x usuários?

- **Multi-tenant:** coluna `clinicId` em todas as tabelas, com isolamento por clínica (Row Level Security no Postgres).
- **Autenticação de verdade:** sessão com cookie `httpOnly`, senhas com hash (argon2/bcrypt) e RBAC (dono, recepção, contador), no lugar do usuário único via variáveis de ambiente.
- **Performance de leitura:** paginação cursor-based e índices compostos (`clinicId, date`) nas listagens e no dashboard.
- **Relatórios assíncronos:** exportações grandes em uma fila de jobs, com o arquivo salvo em storage e um link enviado ao usuário.
- **Qualidade:** testes de unidade nas regras de cálculo, testes de integração na API e E2E (Playwright) rodando no CI antes de cada deploy.

## Rodando localmente

```bash
pnpm install
cp .env.example .env   # preencha DATABASE_URL, DIRECT_URL, ADMIN_EMAIL e ADMIN_PASSWORD
pnpm db:push           # cria as tabelas
pnpm db:seed           # ⚠️ apaga e recria os dados de demonstração
pnpm dev               # http://localhost:3000
```

---

**Leonardo Souza** · [GitHub](https://github.com/leoxdx) · [LinkedIn](https://www.linkedin.com/in/lms-souza/)
