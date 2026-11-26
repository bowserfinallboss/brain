# BRAIN — Project OS

Aplicação para idealizar, planejar e acompanhar projetos: Ideia → Planejamento → Roadmap → Execução → Entrega.

Roda na web com **Supabase** (banco Postgres + login). Não há mais servidor próprio: o front (React) fala direto com o Supabase, e a segurança fica no banco via Row Level Security — cada usuário só enxerga os próprios dados.

## Como rodar localmente

1. Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (Supabase → Project Settings → API).
2. Rode:

```bash
npm install
npm run dev
```

Abra `http://localhost:5173` e entre com o seu usuário do Supabase.

## Login

- A tela de login fica em `/login`; todas as outras rotas exigem sessão.
- Usuários são criados em Supabase → Authentication → Users → **Add user**.
- Recomendado: desligar cadastros públicos em Authentication → Sign In / Providers → **Allow new users to sign up** (desmarcado).

## Deploy (Vercel)

1. Suba o projeto para o GitHub e importe na Vercel (framework: Vite).
2. Em Environment Variables, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. No Supabase → Authentication → URL Configuration, coloque a URL da Vercel em **Site URL**.

O `vercel.json` já redireciona as rotas do React Router para o `index.html`.

## Estrutura do hub

| Rota | Ferramenta |
| --- | --- |
| `/login` | Login |
| `/` | Página inicial do hub (escolha da ferramenta) |
| `/gerenciador/*` | Gerenciador de Projetos |
| `/demandas` | Demandas (placeholder, a construir) |

O prefixo do gerenciador fica em `src/routes.ts` (`PM`). Para adicionar uma nova ferramenta: crie a rota em `src/App.tsx` (dentro de `<RequireAuth>`) e adicione um card em `TOOLS` no `src/pages/hub/HubHome.tsx`.

## Stack

- Frontend: React + TypeScript + Vite + Tailwind CSS + TanStack Query
- Backend: Supabase (Postgres + Auth + RLS)
- Acesso a dados: `src/api/db.ts` (todas as consultas) e hooks em `src/api/*.ts`
- Login: `src/auth/` e `src/pages/Login.tsx`

## Banco de dados

O schema está em `supabase/migrations/`. Tabelas: `ideas`, `projects`, `phases`, `milestones`, `tasks`, `subtasks`, `decisions` — colunas em camelCase, todas com `userId` e RLS.

As pastas `server/` e `prisma/` são da versão local antiga (SQLite) e não são mais usadas pelo app.
