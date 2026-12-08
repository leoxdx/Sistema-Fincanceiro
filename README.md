# ✨ Lumina — Gestão Financeira Odontológica

> Aplicação web full stack para gestão financeira e controle de estoque de consultório odontológico, com dashboard, gráficos, pacientes, pagamentos, despesas, materiais e exportação para Excel.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-DB-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

---

## 🔗 Demo

**Acesse a demonstração:** [https://sistema-fincanceiro.vercel.app/](https://sistema-fincanceiro.vercel.app/)

Você pode clicar diretamente no botão **"Entrar como Demo"** na tela de login ou usar as credenciais abaixo:

```
E-mail: demo@demo.com
Senha:  demo123
```

> ⚠️ A demo roda em um banco isolado e com dados fictícios, apenas para fins de demonstração. Os dados podem ser resetados a qualquer momento.

---

## ✨ Funcionalidades

- 📊 **Dashboard** com visão geral de receitas, despesas e lucro líquido por período
- 📈 **Gráficos** interativos (Recharts) para acompanhar o fluxo de caixa mensal
- 🧑‍⚕️ **Pacientes e pagamentos** com registro por forma de pagamento (Pix, crédito, débito, boleto e dinheiro)
- 💸 **Controle de despesas** com filtros por mês e ano
- 📦 **Controle de estoque de materiais** com alertas de estoque baixo/esgotado, categorias e movimentações de entrada e saída
- 📤 **Exportação para Excel** (ExcelJS) com fechamento mensal completo ou sem dinheiro
- 🔐 **Acesso protegido** por autenticação (com botão de acesso rápido para demonstração)
- 📱 **Layout responsivo** com TailwindCSS e componentes acessíveis (shadcn/ui + Radix)

---

## 🛠️ Tecnologias

**Front-end**
- [Next.js 16](https://nextjs.org/) (App Router) + [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [TailwindCSS 4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (Radix UI)
- [Recharts](https://recharts.org/) — gráficos
- [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) — formulários e validação
- [Lucide React](https://lucide.dev/) — ícones
- [Sonner](https://sonner.emilkowal.ski/) — notificações

**Back-end / Dados**
- [Prisma ORM](https://www.prisma.io/)
- [PostgreSQL](https://www.postgresql.org/)
- [Supabase](https://supabase.com/) (banco PostgreSQL gerenciado)
- [ExcelJS](https://github.com/exceljs/exceljs) — geração de planilhas

---

## 🚀 Rodando localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18+
- [pnpm](https://pnpm.io/) (recomendado) ou npm
- Um banco PostgreSQL (local ou no [Supabase](https://supabase.com/))

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/leoxdx/Sistema-Fincanceiro.git
cd Sistema-Fincanceiro

# 2. Instale as dependências
pnpm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# edite o .env com seus valores (veja a seção abaixo)

# 4. Gere o Prisma Client, sincronize o banco e popule com dados de demonstração
pnpm prisma:generate
pnpm db:push
pnpm db:seed

# 5. Rode o projeto em modo de desenvolvimento
pnpm dev
```

A aplicação ficará disponível em **http://localhost:3000**.

---

## 🔑 Variáveis de ambiente

Crie um arquivo `.env` na raiz (use o `.env.example` como base):

| Variável         | Descrição                                              |
| ---------------- | ------------------------------------------------------ |
| `DATABASE_URL`   | String de conexão do PostgreSQL                        |
| `ADMIN_EMAIL`    | E-mail usado para acessar o sistema                    |
| `ADMIN_PASSWORD` | Senha de acesso ao sistema                             |

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=SuaSenhaSecreta
```

> 🔒 O arquivo `.env` **nunca** deve ser enviado ao GitHub. Ele já está no `.gitignore`.

---

## 📜 Scripts disponíveis

| Comando                | O que faz                                  |
| ---------------------- | ------------------------------------------ |
| `pnpm dev`             | Inicia o servidor de desenvolvimento       |
| `pnpm build`           | Gera a build de produção                   |
| `pnpm start`           | Roda a build de produção                   |
| `pnpm lint`            | Roda o ESLint                              |
| `pnpm prisma:generate` | Gera o Prisma Client                       |
| `pnpm db:push`         | Sincroniza o schema do Prisma com o banco  |
| `pnpm db:seed`         | Popula o banco com dados fictícios de demo |

---

## 📁 Estrutura do projeto

```
Sistema-Fincanceiro/
├── app/          # Rotas e páginas (Next.js App Router)
├── components/   # Componentes de UI reutilizáveis
├── hooks/        # Custom hooks de React
├── lib/          # Utilitários e configurações
├── prisma/       # Schema e migrações do Prisma
├── public/       # Arquivos estáticos
├── styles/       # Estilos globais
└── .env.example  # Exemplo de variáveis de ambiente
```

---

## 🗺️ Roadmap

- [x] Instância de demonstração pública com dados fictícios
- [x] Script de seed para popular o banco
- [ ] Testes automatizados
- [ ] Cadastro de múltiplos usuários (multiusuário)
- [ ] Categorias personalizáveis

---

## 👤 Autor

**Leonardo Souza**

[![GitHub](https://img.shields.io/badge/GitHub-leoxdx-181717?logo=github)](https://github.com/leoxdx)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-lms--souza-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/lms-souza/)
[![Email](https://img.shields.io/badge/Email-leonardomtzsouza@gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:leonardomtzsouza@gmail.com)

---

> Projeto desenvolvido com foco em organização financeira e boas práticas de arquitetura full stack.
