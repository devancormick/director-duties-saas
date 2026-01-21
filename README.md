# Director's Duties Tracker

SaaS for childcare directors to manage tasks, plan duties, track compliance, and stay organized.

## Tech Stack (T3)

- **Next.js 14** (App Router)
- **TypeScript**
- **tRPC** (type-safe API)
- **Prisma** (PostgreSQL ORM)
- **Tailwind CSS**
- **NextAuth.js** (credentials provider)

## Features

- Dashboard with progress meters (Daily, Weekly, Monthly, Annual)
- Duty tracker with add/edit/delete and frequency tabs
- Monthly calendar planner
- Custom workflow templates
- Analytics and reporting
- Role-based access (Director, Assistant Director, Admin)

## Setup

1. Copy `.env.example` to `.env` and set:

   - `DATABASE_URL` – PostgreSQL connection string
   - `NEXTAUTH_SECRET` – random string for sessions

2. Install and run:

```bash
npm install
npm run db:push
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## Scripts

- `npm run dev` – start dev server
- `npm run build` – build for production
- `npm run db:push` – push schema to DB
- `npm run db:studio` – open Prisma Studio

## License

Proprietary – Private. All rights reserved.
