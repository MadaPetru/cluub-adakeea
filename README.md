# Club Adakeea

Website + loyalty for **Adakeea Grill** — Next.js on **Vercel**, Postgres via **Neon** (Vercel Marketplace).

## Stack

- `apps/web` — Next.js App Router, Auth.js (username/password + Google), Prisma
- `packages/pos` — POS provider factory (mock by default)
- `apps/mobile` — Expo (later)

## Roles

| Rol   | Access |
|-------|--------|
| USER  | Club QR / puncte |
| ADMIN | Meniuri, POS, useri, statistici, setări, mesaje |

## Local (same Vercel DB)

```bash
npm install
npx vercel link          # project club-adakeea
npx vercel env pull apps/web/.env.local
npm run dev
```

Demo seed (rulează o dată pe DB):

```bash
npm run db:seed -w @club-adakeea/web
```

| Username | Parolă       | Rol   |
|----------|--------------|-------|
| `alex`   | `adakeea123` | USER  |
| `admin`  | `adakeea123` | ADMIN |

## Google OAuth

Configure in Google Cloud Console + Vercel env:

- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- Redirect: `https://<your-domain>/api/auth/callback/google`

## Deploy

- **Production:** https://club-adakeea.vercel.app  
- **Repo (Cursor Origin):** https://cursor.com/codebase/mada-petru/club-adakeea  
- **Vercel project:** https://vercel.com/madapetrus-projects/club-adakeea  
- **DB:** Neon (`club-adakeea-db`) on Vercel Marketplace (production / preview / development)

```bash
npx vercel          # preview
npx vercel --prod   # production
```

Build runs `prisma generate && prisma db push && next build`.
