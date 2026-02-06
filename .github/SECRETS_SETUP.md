# GitHub Secrets Setup

Add these repository secrets so CI and deployment work:

**Settings → Secrets and variables → Actions → New repository secret**

| Secret | Description | Example |
|--------|-------------|---------|
| `DATABASE_URL` | **Cloud PostgreSQL URL** (no localhost in Actions) | `postgresql://user:pass@db.region.provider.com:5432/director_duties` |
| `NEXTAUTH_SECRET` | NextAuth signing key (min 32 chars) | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Production app URL | `https://your-app.vercel.app` |

**Cloud DB providers:** [Neon](https://neon.tech), [Supabase](https://supabase.com), [Railway](https://railway.app)

**Fallback:** If `DATABASE_URL` is not set, CI uses a local PostgreSQL service container.

**GitHub Pages:** Serves the static landing page from `web/`. Enable in **Settings → Pages → Source: GitHub Actions**.

---

⚠️ **Important:** Never commit real credentials. Revoke and rotate any token exposed in chat or logs.
