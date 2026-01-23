# Stack Variants

This repo implements the Director's Duties SaaS using multiple stack alternatives. Each stack lives on its own branch.

| Branch | Stack | Description |
|--------|-------|-------------|
| `main` | T3 (Next.js + tRPC + Prisma + NextAuth + Tailwind) | Original full type-safe stack |
| `nextjs-rest-zod` | Next.js + REST + Zod + Prisma + Auth.js | Simpler than T3, no tRPC |
| `nextjs-drizzle-hono` | Next.js + Hono + Drizzle + Zod + Auth.js | Lightweight, edge-ready, Drizzle ORM |
| `nextjs-supabase` | Next.js + Supabase | BaaS, no backend to maintain |
| `remix-prisma-rest` | Remix + Prisma + REST + Zod | Web-native, loaders/actions |
| `sveltekit-drizzle` | SvelteKit + Drizzle + Zod | Lean, fast, minimal boilerplate |
| `backend-first` | NestJS + Next.js | Separate backend/frontend, enterprise-ready |

## Switching stacks

```bash
git checkout <branch-name>
npm install
npm run db:push   # if using Prisma/Drizzle
npm run dev
```
