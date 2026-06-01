# QPCSR Stream

Plataforma de streaming (IPTV) com filmes, séries e canais ao vivo. Contas
gratuitas assistem a filmes e séries; assinantes Premium liberam os canais ao
vivo. Inclui login (Google + email/senha), pagamento via Mercado Pago e um
painel administrativo completo.

Construído com **Next.js 14 (App Router) + JavaScript**, **Prisma + Supabase
(Postgres)**, **Auth.js (NextAuth v5)**, **Mercado Pago** e player **HLS
(hls.js)**. Design aplicando a skill **Impeccable** (paleta violeta sobre dark,
OKLCH, otimizado para PC e TV).

## Telas

- **Login / Cadastro** — Google ou email/senha
- **Início** — destaque + trilhas de filmes, séries e novidades
- **Ao Vivo** — grade de canais com player (exclusivo Premium)
- **Filmes** e **Séries** — catálogo em grade
- **Pesquisar** — busca por nome, gênero ou descrição
- **Perfil** — conta + status da assinatura
- **Admin** — CRUD de canais, filmes, séries e episódios; gestão de usuários e assinaturas

## Rodando localmente

```bash
npm install
npm run db:push      # cria as tabelas no Supabase
npm run db:seed      # popula com dados de exemplo + usuários
npm run dev          # http://localhost:3000
```

### Contas de exemplo (criadas pelo seed)

| Tipo  | Email             | Senha     | Acesso                      |
|-------|-------------------|-----------|-----------------------------|
| Admin | admin@qpcsr.tv    | admin123  | Tudo + painel admin         |
| Grátis| user@qpcsr.tv     | user123   | Só filmes e séries          |

> Troque a senha do admin antes de ir para produção.

## Scripts

- `npm run dev` — desenvolvimento
- `npm run build` — build de produção (roda `prisma generate`)
- `npm run start` — servidor de produção
- `npm run db:push` / `db:seed` / `db:studio` — banco

## Deploy na Vercel

1. Suba o repositório no GitHub e importe na Vercel (framework detectado: Next.js).
2. Em **Settings → Environment Variables**, adicione todas as chaves do `.env`
   (veja `.env.example`). **Importante para produção:**
   - `NEXTAUTH_URL`, `AUTH_URL`, `NEXT_PUBLIC_APP_URL` = `https://SEU-DOMINIO.vercel.app`
3. **Google OAuth** (console.cloud.google.com → Credentials): adicione o redirect
   `https://SEU-DOMINIO.vercel.app/api/auth/callback/google` às URIs autorizadas.
4. **Mercado Pago** (painel do desenvolvedor → Webhooks): aponte o webhook para
   `https://SEU-DOMINIO.vercel.app/api/webhooks/mercadopago` (evento
   *Assinaturas / preapproval*).
5. O banco (Supabase) já está apontado pelas variáveis `DATABASE_URL` e
   `DIRECT_URL`. As tabelas são criadas com `npm run db:push` (rode uma vez,
   localmente, apontando para o banco de produção).

## Como o controle de acesso funciona

- `Subscription.status === "ACTIVE"` (ou papel `ADMIN`) libera o **Ao Vivo**.
- O checkout cria um **preapproval** no Mercado Pago e marca a assinatura como
  `PENDING`. Quando o pagamento é autorizado, o **webhook** atualiza para
  `ACTIVE`. A página `/live` faz a verificação direto no banco, então o acesso
  é refletido imediatamente.
- O admin também pode ativar/cancelar assinaturas manualmente pelo painel.

## Estrutura

```
prisma/schema.prisma      modelos (User, Subscription, Channel, Title, Episode...)
prisma/seed.js            dados de exemplo
src/auth.js               configuração Auth.js (Google + credenciais)
src/middleware.js         proteção de rotas
src/lib/                  prisma, mercadopago, plano, guards
src/app/(app)/            telas autenticadas (home, live, movies, series, search, profile, title)
src/app/admin/            painel administrativo
src/app/api/              rotas de API (auth, register, checkout, webhook, admin, watchlist)
src/components/           Sidebar, Player, cards, modais admin, etc.
src/styles/ui.css         sistema de design
```
