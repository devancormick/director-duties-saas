# Backend-First (NestJS + Next.js) Stack

This branch scaffolds a split architecture: NestJS backend + Next.js frontend.

## Stack

- **Backend**: NestJS (Node.js), Prisma or TypeORM, JWT auth
- **Frontend**: Next.js (React), fetch/axios to REST or GraphQL
- **API**: REST or GraphQL (Apollo)
- **Deployment**: Separate services (e.g. backend on Railway, frontend on Vercel)

## Setup

```bash
# Backend
npx @nestjs/cli new director-duties-api
cd director-duties-api && npx prisma init

# Frontend (separate repo or monorepo)
npx create-next-app@latest director-duties-web
```

## Key Benefits

- Clear service boundaries
- Backend team can work independently
- Multiple clients (web, mobile, external API consumers)
- Industry-standard for enterprise

## Recommended Structure

```
director-duties-saas/
  packages/
    api/          # NestJS
      src/
        auth/
        tasks/
        dashboard/
        workflows/
    web/          # Next.js
      src/
        app/
        lib/
          api.ts  # fetch to http://localhost:3001/api
```

## API Contract

- `POST /auth/register`
- `POST /auth/login`
- `GET /tasks?frequency=DAILY`
- `POST /tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`
- `GET /dashboard/stats`
- `GET /workflows`
- `POST /workflows/apply`
