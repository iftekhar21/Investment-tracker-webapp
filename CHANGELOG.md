# Changelog

All notable changes to Investment Tracker are documented here.
Format: newest first. Each entry matches a Git commit.

## [UI v4] - Rich interface
### Added
- `app/globals.css` design system: dark theme, cards, buttons, inputs, progress bars
- Premium login page with gradient background and glass card
- Dashboard sidebar with navigation and goal progress card
- KPI cards: Current Value, Total Invested, Profit/Loss, Monthly Target
- Rs 1 Crore goal progress bar with remaining amount
- Category cards: Mutual Funds, Stocks, IPO, Business with portfolio share
- Recent investments list with per-entry gain/loss and empty state
- Mobile responsive layout

### Changed
- `app/layout.tsx` imports `globals.css`
- `app/login/page.tsx`, `app/dashboard/page.tsx` redesigned
- `components/AddInvestmentForm.tsx` labels, loading state
- `components/LogoutButton.tsx` styled

## [Fix] - Pin TypeScript 5 for Next.js 14
### Fixed
- Build failed: "Please install typescript" even though installed
- Cause: TypeScript 7 and @types/react 19 are incompatible with Next.js 14 / React 18
- Pinned: typescript@5.5.4, @types/react@18.3.3, @types/node@20.14.12

## [v3] - Relative imports fix
### Fixed
- Build failed: Module not found "@/lib/supabase/client"
- Cause: `@/` path alias missing in tsconfig
- Changed all imports to relative paths, added correct `tsconfig.json`

## [v2] - Root layout fix
### Fixed
- Build failed: login/page.tsx doesn't have a root layout
- Added `app/layout.tsx` and `app/page.tsx` redirect to dashboard
- Next.js 14 cookie handling in Supabase server/middleware clients
- Added `.gitignore` for `.env.local`

## [v1] - Formal Google login
### Added
- Supabase Google OAuth with account chooser (`prompt: select_account`)
- `app/auth/callback/route.ts` code exchange
- `middleware.ts` protects `/dashboard`, redirects to `/login`
- `lib/supabase/` browser, server, middleware clients
- `investments` table with Row Level Security: own rows only
- Dashboard totals, category-wise totals, add investment form

### Security
- RLS enabled, `user_id` on every row, server uses `getUser()` not `getSession()`
- Env variables in Vercel, not in Git

## Planned
- Edit / delete investment entries
- Charts: category allocation, monthly growth
- Monthly view Dec 2026 - Nov 2030, 4-year plan
- IPO tracker: applied, allotment, listing, refund status
