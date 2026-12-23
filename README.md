# Investment Tracker - Formal Auth Pack

## 1. Install
npm install @supabase/supabase-js @supabase/ssr

## 2. Copy files into your project (same paths)
- middleware.ts -> project root (or src/middleware.ts if you use src/)
- lib/supabase/client.ts
- lib/supabase/server.ts
- lib/supabase/middleware.ts
- app/auth/callback/route.ts
- app/login/page.tsx
- app/dashboard/page.tsx
- components/LogoutButton.tsx
- components/AddInvestmentForm.tsx

If you use src/ folder, put app/, lib/, components/ inside src/ and middleware.ts inside src/.

## 3. Env (.env.local and Vercel)
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

After adding in Vercel: Deployments > Redeploy (uncheck build cache).

## 4. Supabase SQL
Supabase Dashboard > SQL Editor > paste supabase/schema.sql > Run.

## 5. Supabase Auth URLs
Authentication > URL Configuration
Site URL: https://your-app.vercel.app
Redirect URLs:
https://your-app.vercel.app/**
http://localhost:3000/**

## 6. Google Cloud
OAuth Client > Authorized redirect URIs:
https://YOUR-REF.supabase.co/auth/v1/callback

## 7. Test
Incognito > open https://your-app.vercel.app/dashboard
It must redirect to /login. Then login with Google.
