# Deployment Guide: Time-Fit TV

Complete guide for deploying Time-Fit TV frontend and backend off Replit.

## Overview

- **Frontend**: Next.js 14 (App Router) → Netlify
- **Backend**: FastAPI + GraphQL → Render.com
- **Database**: PostgreSQL → Neon or Render PostgreSQL

---

## Prerequisites

1. **GitHub Account** - Repository for code
2. **Netlify Account** - Free tier for frontend hosting
3. **Render Account** - Free tier for backend hosting
4. **Neon Account** (or use Render PostgreSQL) - Free tier for database
5. **API Keys**:
   - Trakt API (Client ID + Secret)
   - Fanart.tv API Key

---

## Part 1: Database Setup (Neon PostgreSQL)

### Step 1: Create Neon Project

1. Go to [neon.tech](https://neon.tech) and sign up
2. Create a new project: "timefit-tv"
3. Select region closest to your Render backend region
4. Copy the connection string (looks like):
   ```
   postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
5. **Save this DATABASE_URL** - you'll need it for backend deployment

### Alternative: Render PostgreSQL

If you prefer keeping database on Render:

1. In Render dashboard → New → PostgreSQL
2. Name: timefit-tv-db
3. Region: Same as backend (e.g., Oregon)
4. Plan: Free
5. Copy internal connection string after creation

---

## Part 2: Backend Deployment (Render)

### Step 2: Push Code to GitHub

```bash
cd /Users/haneefshaikh/Documents/AI/DocuDigest
git init
git add .
git commit -m "Initial commit: Time-Fit TV app"
git branch -M main
git remote add origin https://github.com/yourusername/timefit-tv.git
git push -u origin main
```

### Step 3: Deploy Backend to Render

1. Go to [render.com](https://render.com) → Dashboard
2. Click **New +** → **Web Service**
3. Connect your GitHub repository
4. Configure:

   - **Name**: `timefit-tv-backend`
   - **Region**: Oregon (or closest to you)
   - **Branch**: `main`
   - **Runtime**: Docker
   - **Dockerfile Path**: `./Dockerfile`
   - **Plan**: Free

5. **Environment Variables** (Click "Advanced" → Add Environment Variables):

   | Key                   | Value                            | Notes                        |
   | --------------------- | -------------------------------- | ---------------------------- |
   | `DATABASE_URL`        | `<your-neon-connection-string>`  | From Neon or Render DB       |
   | `TRAKT_CLIENT_ID`     | `<your-trakt-id>`                | From Trakt API               |
   | `TRAKT_CLIENT_SECRET` | `<your-trakt-secret>`            | From Trakt API               |
   | `FANART_API_KEY`      | `<your-fanart-key>`              | From Fanart.tv               |
   | `JWT_SECRET_KEY`      | Generate: `openssl rand -hex 32` | Min 32 chars random          |
   | `ALLOWED_ORIGINS`     | `https://your-site.netlify.app`  | Update after frontend deploy |
   | `APP_ENV`             | `production`                     |                              |

6. Click **Create Web Service**
7. Wait for build to complete (~5 minutes)
8. **Copy your backend URL**: `https://timefit-tv-backend.onrender.com`

### Step 4: Verify Backend

Visit: `https://timefit-tv-backend.onrender.com/health`

Should return:

```json
{
  "status": "healthy",
  "service": "Time-Fit TV API",
  "version": "0.1.0"
}
```

---

## Part 3: Frontend Deployment (Netlify)

### Step 5: Prepare Frontend

Create `frontend/.env.local` (for local testing):

```bash
NEXT_PUBLIC_API_BASE=https://timefit-tv-backend.onrender.com
```

### Step 6: Deploy to Netlify

1. Go to [netlify.com](https://netlify.com) → Dashboard
2. Click **Add new site** → **Import an existing project**
3. Connect to GitHub → Select your repository
4. Configure build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `.next` (or leave default, Netlify auto-detects)
5. **Environment variables** → Add:
   - `NEXT_PUBLIC_API_BASE` = `https://timefit-tv-backend.onrender.com`
6. Click **Deploy site**
7. Wait for deployment (~2 minutes)
8. **Copy your frontend URL**: `https://random-name-12345.netlify.app`

### Step 7: Update CORS in Backend

1. Go back to Render dashboard → Your backend service
2. Environment → Edit `ALLOWED_ORIGINS`
3. Change to: `https://your-actual-site.netlify.app`
4. Save changes → Backend will redeploy

---

## Part 4: Custom Domain (Optional)

### Frontend (Netlify)

1. Netlify dashboard → Domain settings
2. Add custom domain (e.g., `timefit.tv`)
3. Follow DNS instructions (add CNAME or A record)
4. Enable HTTPS (automatic via Let's Encrypt)

### Backend (Render)

1. Render dashboard → Settings → Custom Domain
2. Add `api.timefit.tv`
3. Add CNAME record in your DNS: `api.timefit.tv → your-service.onrender.com`
4. Update frontend env: `NEXT_PUBLIC_API_BASE=https://api.timefit.tv`
5. Update backend CORS: `ALLOWED_ORIGINS=https://timefit.tv,https://www.timefit.tv`

---

## Part 5: Verification & Testing

### Test Backend GraphQL

Visit: `https://timefit-tv-backend.onrender.com/graphql`

Try query:

```graphql
query {
  recommendations(timeAvailable: 30) {
    id
    name
    episodeRunTime
  }
}
```

### Test Frontend

1. Visit your Netlify URL
2. Try searching for shows with 30 min time
3. Click a show → verify details page loads
4. Test login/register (create account)

---

## Part 6: Monitoring & Maintenance

### Logs

**Backend (Render)**:

- Dashboard → Your service → Logs tab
- Real-time structured JSON logs

**Frontend (Netlify)**:

- Functions tab (if using) → View logs
- Deploy logs for build issues

### Performance

- **First deploy** on Render free tier: Cold start ~30s
- After first request: Backend stays warm for 15 min
- Use [UptimeRobot](https://uptimerobot.com) to ping `/health` every 5 min to keep warm

### Database

- Neon free tier: 0.5 GB storage, auto-scales to zero
- Render PostgreSQL free tier: 90 days, then pauses (upgrade to paid)
- **Backup**: Render auto-backs up paid plans; Neon offers point-in-time recovery on paid

---

## Part 7: Cost Breakdown

### Free Tier (Good for MVP/testing)

| Service   | Plan         | Limits                                        |
| --------- | ------------ | --------------------------------------------- |
| Netlify   | Free         | 100 GB bandwidth/month, 300 build minutes     |
| Render    | Free         | 750 hrs/month, sleeps after 15 min inactivity |
| Neon      | Free         | 0.5 GB storage, 5 projects                    |
| **Total** | **$0/month** |                                               |

### Recommended Paid (For production traffic)

| Service   | Plan           | Cost                | Notes                         |
| --------- | -------------- | ------------------- | ----------------------------- |
| Netlify   | Pro            | $19/month           | 1 TB bandwidth, faster builds |
| Render    | Starter        | $7/month            | Always-on, 512 MB RAM         |
| Neon      | Pro            | $19/month           | 10 GB storage, backups        |
| **Total** | **~$45/month** | Supports ~10K users |

---

## Part 8: Environment Variables Checklist

### Backend (.env or Render Environment Variables)

```bash
DATABASE_URL=postgresql://...
TRAKT_CLIENT_ID=...
TRAKT_CLIENT_SECRET=...
FANART_API_KEY=...
JWT_SECRET_KEY=...
ALLOWED_ORIGINS=https://your-site.netlify.app
APP_ENV=production
```

### Frontend (.env.local or Netlify Environment Variables)

```bash
NEXT_PUBLIC_API_BASE=https://your-backend.onrender.com
```

---

## Part 9: Troubleshooting

### Backend won't start

1. Check Render logs for error
2. Common issues:
   - Missing environment variable → Add in Render dashboard
   - Database connection fail → Verify DATABASE_URL format
   - Build fails → Check Dockerfile syntax

### Frontend can't reach backend

1. Check CORS error in browser console
2. Verify `ALLOWED_ORIGINS` in backend includes exact frontend URL (with https://)
3. Test backend directly: `curl https://backend-url/health`

### Database migration errors

1. SSH into Render (or use local connection):

   ```bash
   # Connect to DB
   psql $DATABASE_URL

   # Check tables
   \dt

   # If empty, migrations didn't run
   ```

2. Manually run migrations:
   - Render → Shell tab → Run: `alembic upgrade head`

### GraphQL errors

1. Check backend logs in Render
2. Test query in GraphQL playground: `/graphql`
3. Verify external APIs (Trakt/Fanart) are responding

---

## Part 10: Next Steps

### Security Hardening

1. Add rate limiting (use Render Redis add-on or Upstash)
2. Implement refresh tokens for JWT
3. Add CSP headers in Next.js middleware
4. Enable Netlify Forms bot detection

### Performance

1. Add Redis caching (Upstash free tier)
2. Enable Next.js ISR (Incremental Static Regeneration)
3. Add CDN for poster images (Cloudinary free tier)

### Monitoring

1. Add [Sentry](https://sentry.io) for error tracking (free tier: 5K errors/month)
2. Add [PostHog](https://posthog.com) for analytics (free tier: 1M events)
3. Set up [Render healthchecks](https://render.com/docs/deploys#health-checks)

---

## Quick Reference Commands

### Local Development

```bash
# Backend
cd /Users/haneefshaikh/Documents/AI/DocuDigest
cp .env.example .env
# Edit .env with your keys
pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --reload --port 8000

# Frontend (separate terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

### Deploy Updates

```bash
# Commit changes
git add .
git commit -m "Your changes"
git push

# Render auto-deploys main branch
# Netlify auto-deploys main branch
```

### View Logs

```bash
# Render: Dashboard → Service → Logs
# Netlify: Dashboard → Deploys → Deploy log

# Or use CLI tools:
npm install -g netlify-cli
netlify logs --prod

# Render CLI (install render-cli if available)
```

---

## Support & Resources

- **Render Docs**: https://render.com/docs
- **Netlify Docs**: https://docs.netlify.com
- **Neon Docs**: https://neon.tech/docs
- **FastAPI Docs**: https://fastapi.tiangolo.com
- **Next.js Docs**: https://nextjs.org/docs

---

## Checklist: Deployment Readiness

- [ ] GitHub repository created and code pushed
- [ ] Neon database created, connection string saved
- [ ] Trakt API keys obtained
- [ ] Fanart API key obtained
- [ ] Backend deployed to Render with all env vars
- [ ] Backend health check passes
- [ ] Frontend deployed to Netlify
- [ ] Frontend can load recommendations
- [ ] CORS updated to allow frontend domain
- [ ] Custom domain configured (optional)
- [ ] Monitoring/logging confirmed working

---

**You're now fully deployed and independent of Replit!** 🎉

For questions or issues, check service status pages:

- [Render Status](https://status.render.com)
- [Netlify Status](https://www.netlifystatus.com)
- [Neon Status](https://neonstatus.com)
