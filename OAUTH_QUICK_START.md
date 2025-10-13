# OAuth Quick Start Guide

## 🚀 What You Just Got

✅ Google + GitHub social login  
✅ Secure refresh token rotation  
✅ Account linking (social + password)  
✅ 15-minute access tokens  
✅ 30-day refresh tokens  
✅ Device session tracking  

## 📋 Before You Deploy

### 1. Get OAuth Credentials

**Google**: [console.cloud.google.com](https://console.cloud.google.com)
- Create OAuth 2.0 Client ID
- Add redirect: `https://your-backend.com/auth/google/callback`

**GitHub**: [github.com/settings/developers](https://github.com/settings/developers)
- New OAuth App
- Callback: `https://your-backend.com/auth/github/callback`

### 2. Set Environment Variables

```bash
# In Render Dashboard or .env
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxx
GITHUB_CLIENT_ID=Iv1.xxx
GITHUB_CLIENT_SECRET=xxx
OAUTH_REDIRECT_URI=https://find-your-show.onrender.com
```

### 3. Deploy

```bash
# Merge and push (migration runs automatically)
git checkout main
git merge implement-oauth-setup
git push origin main
```

## 🎨 Frontend Integration

```typescript
// Add login buttons
<button onClick={() => window.location.href = `${API_URL}/auth/google/start`}>
  Continue with Google
</button>

<button onClick={() => window.location.href = `${API_URL}/auth/github/start`}>
  Continue with GitHub
</button>

// Handle callback response
const { access_token, user } = await response.json();
setAccessToken(access_token);  // Store in memory or state

// Auto-refresh
const refreshToken = async () => {
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include'  // Important!
  });
  const { access_token } = await res.json();
  return access_token;
};

// Logout
const logout = async () => {
  await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include'
  });
};
```

## 🔐 Security Highlights

- **Access tokens**: 15 min (short-lived, in memory)
- **Refresh tokens**: 30 days (HttpOnly cookie, hashed in DB)
- **CSRF protection**: State parameter validation
- **Token rotation**: New refresh token on every refresh
- **Email verified**: Required from OAuth providers

## 📊 New Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/auth/google/start` | Start Google login |
| GET | `/auth/github/start` | Start GitHub login |
| GET | `/auth/{provider}/callback` | OAuth callback (auto) |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Invalidate session |

## 🗄️ New Database Tables

- **`social_accounts`**: Links OAuth providers to users
- **`refresh_tokens`**: Stores hashed refresh tokens with device info

## ✅ Testing Locally

```bash
# 1. Install dependencies
pip install authlib itsdangerous

# 2. Set local env vars (use http://localhost:8000)
export GOOGLE_CLIENT_ID=xxx
export GOOGLE_CLIENT_SECRET=xxx
export OAUTH_REDIRECT_URI=http://localhost:8000

# 3. Run migration
alembic upgrade head

# 4. Start server
uvicorn main:app --reload

# 5. Test: http://localhost:8000/auth/google/start
```

## 📚 Full Documentation

- **Setup Guide**: `OAUTH_SETUP.md` (comprehensive)
- **Implementation Details**: `OAUTH_IMPLEMENTATION_SUMMARY.md`
- **API Docs**: Visit `/docs` when server running

## 🐛 Troubleshooting

**"Redirect URI mismatch"**  
→ Check OAuth provider config matches exactly (include/exclude trailing slash consistently)

**"OAuth not configured"**  
→ Verify environment variables are set and loaded

**"Email not verified"**  
→ User must verify email with provider first

**Refresh not working**  
→ Ensure `credentials: 'include'` in fetch + CORS allows credentials

## 🎯 Next Steps

1. Deploy to production ✅
2. Test social login flows
3. Add frontend UI for OAuth buttons
4. Monitor success rates
5. Consider adding rate limiting (recommended)

## 📞 Need Help?

See troubleshooting section in `OAUTH_SETUP.md` or check server logs for detailed errors.

---

**Status**: Ready for deployment 🚀  
**Branch**: `implement-oauth-setup`  
**Migration**: Applied locally, will auto-apply on deploy
