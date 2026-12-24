# TravelFund

Vacation savings planner built with Next.js App Router, TypeScript, Supabase Auth/Postgres, Lucide and Recharts.

## Run locally

1. Install Node.js 20+ and run `npm install`.
2. Copy `.env.local.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Never put a service role key in a client environment variable.
3. Run `supabase/migrations/202612120001_initial_schema.sql` in the Supabase SQL editor (or apply it with the Supabase CLI).
4. In Supabase Auth, enable email/password sign-in and choose whether email confirmation is required.
   Add `http://localhost:3000/auth/callback` to the Auth URL Configuration's redirect allow list for local email confirmation. Add the deployed callback URL before production use.
5. Run `npm run dev` and open `http://localhost:3000`.

The root URL redirects to the private dashboard. Without Supabase environment values, authentication screens explain the missing configuration; account data is not stored locally. The dashboard, planner, calculator, tracker, history and settings use the authenticated Supabase session and RLS policies.

Protected routes always require an authenticated Supabase account, including during local development. Users without a session are redirected to sign in; the app does not show sample data.

## Notes

- `vacation_plans.current_amount` is maintained from the transaction ledger by a Postgres trigger. The client never writes a balance directly.
- Row level security is enabled on all user tables. The public browser only uses the Supabase publishable/anon key.
- The planner's expense estimate is the sum of transport, accommodation, food, activities, additional costs and emergency fund.

## Deploy on Vercel

1. Import this GitHub repository into Vercel. Vercel detects the Next.js build settings automatically.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the Vercel project's Environment Variables. Use the URL and publishable key from your Supabase project. The legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` is also supported.
3. Confirm the Supabase database migration has been applied, then set the production site URL in Supabase Auth URL Configuration and allow the deployed `/auth/callback` URL.
4. Deploy or redeploy after adding the environment variables. Add the production variables to each Vercel environment where the app will run.
