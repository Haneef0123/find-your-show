# 🎯 Action Items: What You Need to Do

## ✅ Completed (By Me)

1. ✅ Cleaned up `requirements.txt` (removed duplicates, pinned versions)
2. ✅ Created `Dockerfile` for backend deployment
3. ✅ Added `render.yaml` deployment configuration
4. ✅ Hardened CORS (environment-based origins)
5. ✅ Added structured JSON logging for production
6. ✅ Updated frontend to use `NEXT_PUBLIC_API_BASE`
7. ✅ Created comprehensive `DEPLOYMENT.md` guide
8. ✅ Added `.env.example` files (backend + frontend)
9. ✅ Removed Replit artifacts (.replit, replit.nix, etc.)
10. ✅ Set up Alembic migrations (removed `create_all`)
11. ✅ Created `README.md` with quick start instructions

## 📋 What YOU Need to Do

### Step 1: Get API Keys (5-10 minutes)

1. **Trakt API**:

   - Go to: https://trakt.tv/oauth/applications
   - Create account if needed
   - Create new application
   - Copy **Client ID** and **Client Secret**

2. **Fanart.tv API**:
   - Go to: https://fanart.tv/get-an-api-key/
   - Create account
   - Request personal API key (free)
   - Copy **API Key**

### Step 2: Push to GitHub (2 minutes)

```bash
cd /Users/haneefshaikh/Documents/AI/DocuDigest

# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: Migration from Replit"
git branch -M main

# Create GitHub repo at: https://github.com/new
# Name it: find-your-show
# Then push:
git remote add origin https://github.com/Haneef0123/find-your-show.git
git push -u origin main
```

### Step 3: Database Setup (5 minutes)

**Option A: Neon (Recommended)**

1. Go to: https://neon.tech
2. Sign up (GitHub OAuth quick)
3. Create project: "timefit-tv"
4. Copy connection string (starts with `postgresql://`)
5. Save for deployment

**Option B: Render PostgreSQL**

- Will create during backend deployment (easier but expires after 90 days free)

### Step 4: Backend Deployment to Render (10 minutes)

1. Go to: https://render.com/dashboard
2. Sign up with GitHub
3. Click **New +** → **Web Service**
4. Connect repository: `find-your-show`
5. Configure:

   - Name: `timefit-tv-backend`
   - Region: Oregon (or closest)
   - Runtime: **Docker**
   - Branch: `main`
   - Instance: **Free**

6. **Add Environment Variables**:

   Click "Advanced" → "Add Environment Variable":

   ```
   DATABASE_URL = <your-neon-connection-string>
   TRAKT_CLIENT_ID = <from-step-1>
   TRAKT_CLIENT_SECRET = <from-step-1>
   FANART_API_KEY = <from-step-1>
   JWT_SECRET_KEY = <generate-random-32-chars>
   ALLOWED_ORIGINS = http://localhost:5000
   APP_ENV = production
   ```

   **Generate JWT Secret** (run in terminal):

   ```bash
   openssl rand -hex 32
   ```

7. Click **Create Web Service**
8. Wait ~5 minutes for deployment
9. **Save your backend URL**: `https://timefit-tv-backend.onrender.com`

### Step 5: Frontend Deployment to Netlify (5 minutes)

1. Go to: https://app.netlify.com
2. Sign up with GitHub
3. Click **Add new site** → **Import existing project**
4. Connect GitHub → Select `find-your-show`
5. Configure:

   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `.next` (auto-detected)

6. **Add Environment Variable**:

   - Key: `NEXT_PUBLIC_API_BASE`
   - Value: `https://timefit-tv-backend.onrender.com`

7. Click **Deploy site**
8. Wait ~2 minutes
9. **Save your frontend URL**: `https://random-name-12345.netlify.app`

### Step 6: Update CORS (2 minutes)

1. Go back to Render dashboard
2. Your backend service → Environment
3. Edit `ALLOWED_ORIGINS`
4. Change to: `https://your-actual-netlify-url.netlify.app`
5. Save → Backend will auto-redeploy

### Step 7: Test Everything (5 minutes)

1. Visit your Netlify URL
2. Search for shows with 30 minutes available
3. Click a show → verify details load
4. Try creating account
5. Try logging in

## 🎉 You're Done!

Your app is now:

- ✅ Off Replit
- ✅ Backend on Render (auto-deploys on git push)
- ✅ Frontend on Netlify (auto-deploys on git push)
- ✅ Database on Neon
- ✅ Using proper migrations
- ✅ Production-ready logging
- ✅ Environment-based config

## 🔄 Future Updates

To deploy changes:

```bash
# Make your code changes
git add .
git commit -m "Your change description"
git push

# Both Render and Netlify will auto-deploy!
```

## 🆘 If Something Goes Wrong

### Backend won't start

1. Check Render logs → Service → Logs tab
2. Common fix: Missing environment variable
3. Verify DATABASE_URL format

### Frontend can't reach backend

1. Check browser console for CORS error
2. Verify `ALLOWED_ORIGINS` matches frontend URL exactly
3. Test backend: `curl https://your-backend.onrender.com/health`

### Need help?

1. Check `DEPLOYMENT.md` for detailed troubleshooting
2. Check `README.md` for development setup
3. Create GitHub issue

## 📊 Cost Estimate

**Current Setup (Free tier)**:

- Netlify: Free (100GB bandwidth)
- Render: Free (750 hours, sleeps after 15min)
- Neon: Free (0.5GB storage)
- **Total: $0/month**

**Note**: Free Render backend sleeps after inactivity. First request after sleep takes ~30 seconds.

**To keep always-on**: Upgrade Render to Starter ($7/month)

## 🎓 What You Learned

- Containerization with Docker
- Database migrations with Alembic
- Environment-based configuration
- CI/CD via git push
- Serverless frontend deployment
- Backend API deployment
- CORS configuration
- Production logging

## 📝 Next Steps (Optional)

1. Add custom domain (see DEPLOYMENT.md)
2. Set up monitoring (Sentry, PostHog)
3. Add Redis caching (Upstash free tier)
4. Implement refresh tokens
5. Add rate limiting
6. Write tests

---

**Any questions? Check:**

- `README.md` - Quick start & local development
- `DEPLOYMENT.md` - Detailed deployment guide
- GitHub Issues - Report problems

**Ready to start? Go to Step 1! 🚀**
