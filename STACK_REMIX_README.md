# Remix + Prisma + REST Stack

This branch scaffolds the Director's Duties SaaS using Remix.

## Stack

- **Remix** (loaders/actions, web fundamentals)
- **Prisma** (PostgreSQL ORM)
- **REST** (loaders + actions, no tRPC)
- **Zod** (validation)
- **Tailwind CSS**

## Setup

```bash
npx create-remix@latest
# Select: TypeScript, Tailwind, Prisma
# Copy prisma schema from main branch
```

## Key Differences from Next.js

- **Loaders**: Fetch data on route (like getServerSideProps)
- **Actions**: Handle form submissions (POST)
- **Forms**: Use Remix `<Form>` with `action` / `method`
- **No API routes**: Data flows through loaders/actions
- **Prefetching**: Remix prefetches linked routes

## Recommended Structure

```
app/
  routes/
    _index.tsx
    auth.login.tsx
    auth.register.tsx
    dashboard._index.tsx
    dashboard.tasks.tsx
    dashboard.calendar.tsx
    dashboard.workflows.tsx
    dashboard.reports.tsx
  lib/
    db.ts (Prisma)
    auth.server.ts
```
