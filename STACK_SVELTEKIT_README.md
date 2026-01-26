# SvelteKit + Drizzle Stack

This branch scaffolds the Director's Duties SaaS using SvelteKit.

## Stack

- **SvelteKit** (load/unload, +page.server.ts)
- **Drizzle** (lightweight ORM)
- **Zod** (validation)
- **Auth.js** or **Lucia** (auth)
- **Tailwind CSS**

## Setup

```bash
npm create svelte@latest
# Select: Skeleton, TypeScript, Tailwind, ESLint
npm install drizzle-orm postgres drizzle-kit zod
```

## Key Differences from Next.js/React

- **+page.server.ts**: Load data, handle form actions
- **Svelte**: Reactive, smaller bundles, less boilerplate
- **No separate API**: Use form actions and load functions
- **Fast HMR**: Excellent dev experience

## Recommended Structure

```
src/
  lib/
    server/
      db.ts
      auth.ts
  routes/
    +layout.svelte
    +page.svelte
    auth/
      login/+page.svelte
      register/+page.svelte
    dashboard/
      +layout.svelte
      +page.svelte
      tasks/+page.svelte
      calendar/+page.svelte
```
