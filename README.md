# Director's Duties Tracker

SaaS for childcare directors to manage tasks, plan duties, track compliance, and stay organized.

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **REST API** + **Zod** validation
- **Prisma** (PostgreSQL ORM)
- **Tailwind CSS**
- **NextAuth.js** (credentials provider)
- **React Query** (data fetching)

## Features

### Dashboard & Task Overview
- Centralized dashboard with daily, weekly, monthly, annual progress
- Progress meters and visual bar charts (Recharts)
- Overdue task alerts
- Upcoming reminders widget

### Automated Duty Tracker
- Task lists by frequency (Daily, Weekly, Monthly, Annually)
- Add, edit, delete, reorder tasks (drag-and-drop)
- Assign tasks to team members
- Automatic completion tracking

### Interactive Planner
- Monthly calendar view
- Daily view with scheduled tasks
- Schedule tasks to specific days (click-to-schedule)
- Month navigation

### Reminders & Alerts
- Upcoming & due-this-week reminders on dashboard
- Overdue task indicators

### Custom Workflows
- Create templates from existing tasks
- Save templates with center type / state code
- Apply templates to add duty sets

### Data Storage & Export
- Cloud storage with secure login
- Export to **PDF**, **CSV**, **Excel** for compliance and audits

### User Roles & Permissions
- Director, Assistant Director, Admin roles (schema)
- Organization-based multi-user access

### Analytics & Reporting
- Completion overview by category
- Export reports for licensing visits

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

## API Endpoints

- `GET/POST /api/tasks` – list, create tasks
- `PATCH/DELETE /api/tasks/[id]` – update, delete task
- `POST /api/tasks/reorder` – reorder tasks
- `GET /api/dashboard/stats` – dashboard stats
- `GET /api/workflows`, `POST /api/workflows` – list, create workflows
- `POST /api/workflows/apply` – apply workflow template
- `GET /api/export?format=csv|xlsx|pdf` – export tasks
- `GET /api/reminders` – upcoming reminders
- `GET /api/users` – organization users

## Deployment

- Build: `npm run build`
- Start: `npm run start`
- Use PostgreSQL (Neon, Supabase, Railway, etc.)
- Set `NEXTAUTH_URL` for production

## License

Proprietary – Private. All rights reserved.
