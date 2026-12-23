# Investment Tracker — Real App (Google Login, Free)

## Run locally
npm install
cp .env.example .env.local  # fill Supabase URL + anon key
npm run dev
# open http://localhost:3000

## Deploy free
1. Supabase: create project, enable Google provider, paste Google Client ID/Secret, run supabase/schema.sql in SQL Editor
2. Vercel: import this folder/repo, add env vars NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY, Deploy
3. Supabase Authentication > URL Configuration: Site URL = your Vercel URL, Redirect URLs add https://your-app.vercel.app/** and http://localhost:3000/**
4. Test incognito: login page only. Second Google account: empty data.

Never put service_role key in frontend. Never share Google Client Secret.
