# Club Adakeea

Website + loyalty for **Adakeea Grill** — Next.js on **Vercel**, **Supabase** (Auth + Postgres).

## Stack

- `apps/web` — Next.js App Router, Supabase Auth (username/password + Google), Prisma
- `packages/pos` — POS provider factory (mock by default)
- `apps/mobile` — Expo (later)

## Roles

| Rol   | Access |
|-------|--------|
| USER  | Club QR / puncte |
| ADMIN | Meniuri, POS, useri, statistici, setări, mesaje |

## Local

```bash
npm install
cp apps/web/.env.example apps/web/.env
# fill Supabase URL/keys + DATABASE_URL / DIRECT_URL from Supabase dashboard
npm run db:push -w @club-adakeea/web
npm run db:seed -w @club-adakeea/web
npm run dev
```

Creează-ți cont din /register. Accesul e pe **entitlements** (legate de roluri). Pentru ADMIN:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'EMAILUL_TAU';
```

Rolul `ADMIN` acordă entitlements (`admin.panel`, `menu.manage`, …); `USER` doar `loyalty.card`. Codul verifică entitlements, nu rolul.

## Google OAuth (Supabase)

1. Supabase Dashboard → Authentication → Providers → Google
2. Client ID / Secret from Google Cloud Console
3. Redirect URLs in Supabase + Google:
   - `https://hdxvyqocpgverftlemvo.supabase.co/auth/v1/callback`
   - Site URL / additional: `https://club-adakeea.vercel.app/auth/callback`

## Facebook (postare meniu)

1. Meta App + `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` pe Vercel
2. Redirect: `https://club-adakeea.vercel.app/api/social/facebook/callback`
3. Admin → Setări → Conectează Facebook
4. La publicare meniu, bifează Facebook

## Deploy

- **Production:** https://club-adakeea.vercel.app  
- **GitHub:** https://github.com/MadaPetru/cluub-adakeea  
- **Supabase:** https://supabase.com/dashboard/project/hdxvyqocpgverftlemvo  

```bash
npx vercel          # preview
npx vercel --prod   # production
```
