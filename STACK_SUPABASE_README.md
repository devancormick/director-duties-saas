# Next.js + Supabase Stack

This branch implements the Director's Duties SaaS using Supabase as the backend.

## Stack

- **Next.js 14** (App Router)
- **Supabase** (Postgres, Auth, Row Level Security)
- **Tailwind CSS**
- **@supabase/ssr** for Next.js auth

## Setup

1. Create a Supabase project at https://supabase.com
2. Run migrations: Apply `supabase/migrations/001_initial.sql` in Supabase SQL Editor
3. Add to `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Enable Email provider in Supabase Auth settings
5. Create a trigger to insert into `profiles` on auth.users insert
6. `npm install @supabase/supabase-js @supabase/ssr && npm run dev`

## Differences from T3

- No custom backend: Supabase handles DB, Auth, Realtime
- Row Level Security (RLS) for data isolation
- Supabase Auth replaces NextAuth
- Use `createServerClient` from `@supabase/ssr` in middleware and server components
