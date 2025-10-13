# OAuth Testing Guide - Before Merging to Main

This guide will help you test the OAuth implementation on the `implement-oauth-setup` branch before merging to main.

## 🎯 Testing Objectives

1. ✅ Verify OAuth flow works with Google
2. ✅ Verify OAuth flow works with GitHub
3. ✅ Test account linking (social + existing email)
4. ✅ Test refresh token rotation
5. ✅ Test logout functionality
6. ✅ Verify database records are created correctly
7. ✅ Test error scenarios

---

## 📋 Prerequisites

### 1. Create OAuth Applications

#### Google OAuth Setup (5 minutes)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Navigate to: APIs & Services → Credentials
4. Click "Create Credentials" → "OAuth 2.0 Client ID"
5. Configure consent screen if prompted:
   - User Type: External
   - App name: "Time-Fit TV (Testing)"
   - Support email: Your email
   - Scopes: Add `openid`, `email`, `profile`
6. Create OAuth Client ID:
   - Application type: Web application
   - Name: "Time-Fit TV Local Testing"
   - Authorized redirect URIs: `http://localhost:8000/auth/google/callback`
7. Copy Client ID and Client Secret

#### GitHub OAuth Setup (3 minutes)

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in:
   - Application name: "Time-Fit TV Testing"
   - Homepage URL: `http://localhost:8000`
   - Authorization callback URL: `http://localhost:8000/auth/github/callback`
4. Register application
5. Generate a new client secret
6. Copy Client ID and Client Secret

### 2. Configure Environment Variables

```bash
# In /Users/haneefshaikh/Documents/AI/DocuDigest
cp .env.example .env.testing
```

Edit `.env.testing` with your actual credentials:

```bash
# Database (use your existing Neon database)
DATABASE_URL=postgresql+asyncpg://your-neon-connection-string?sslmode=require

# Existing API Keys
TRAKT_CLIENT_ID=your_actual_trakt_id
TRAKT_CLIENT_SECRET=your_actual_trakt_secret
FANART_API_KEY=your_actual_fanart_key

# Security
JWT_SECRET_KEY=your-actual-jwt-secret-key

# OAuth - Google (from step 1)
GOOGLE_CLIENT_ID=your-actual-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-actual-google-secret

# OAuth - GitHub (from step 1)
GITHUB_CLIENT_ID=Iv1.your-actual-github-client-id
GITHUB_CLIENT_SECRET=your-actual-github-secret

# Testing Configuration
OAUTH_REDIRECT_URI=http://localhost:8000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000
APP_ENV=development
```

---

## 🚀 Testing Setup

### Step 1: Start Backend Server

```bash
# Terminal 1 - Backend
cd /Users/haneefshaikh/Documents/AI/DocuDigest

# Activate virtual environment
source .venv/bin/activate

# Load testing environment
export $(cat .env.testing | grep -v '^#' | xargs)

# Verify environment variables loaded
echo "Google Client ID: ${GOOGLE_CLIENT_ID:0:20}..."
echo "GitHub Client ID: ${GITHUB_CLIENT_ID:0:20}..."
echo "OAuth Redirect: $OAUTH_REDIRECT_URI"

# Start server
uvicorn main:app --reload --port 8000
```

Expected output:
```
INFO:     Will watch for changes in these directories: ['/Users/haneefshaikh/Documents/AI/DocuDigest']
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [xxxxx] using StatReload
INFO:     Started server process [xxxxx]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

### Step 2: Verify Server Health

```bash
# Terminal 2 - Testing
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "Time-Fit TV API",
  "version": "0.1.0"
}
```

---

## 🧪 Test Scenarios

### Test 1: Google OAuth Flow ✅

#### 1.1 Start Google OAuth

Open in browser:
```
http://localhost:8000/auth/google/start
```

**Expected behavior:**
- Browser redirects to Google sign-in page
- URL contains: `accounts.google.com/o/oauth2`
- State parameter in URL
- Check browser cookies (DevTools → Application → Cookies):
  - Should see `oauth_state` cookie set

#### 1.2 Complete Authorization

- Sign in with your Google account
- Grant permissions (email, profile)
- Browser redirects back to `http://localhost:8000/auth/google/callback`

**Expected response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "username": "your_name",
    "email": "your.email@gmail.com"
  }
}
```

**Check cookies:**
- `refresh_token` cookie should be set
- `oauth_state` cookie should be cleared

#### 1.3 Verify Database Records

```bash
# Connect to your database
psql $DATABASE_URL
```

```sql
-- Check user was created
SELECT id, username, email, hashed_password FROM users ORDER BY id DESC LIMIT 1;

-- Check social account was linked
SELECT sa.id, sa.provider, sa.provider_user_id, sa.email_at_auth, u.email 
FROM social_accounts sa 
JOIN users u ON sa.user_id = u.id 
ORDER BY sa.id DESC LIMIT 1;

-- Check refresh token was created
SELECT id, user_id, expires_at, user_agent 
FROM refresh_tokens 
ORDER BY id DESC LIMIT 1;
```

**Expected:**
- User row: `hashed_password` should be NULL (social-only account)
- Social account row: `provider` = 'google'
- Refresh token row: `expires_at` = 30 days from now

---

### Test 2: GitHub OAuth Flow ✅

#### 2.1 Start GitHub OAuth

Open in browser:
```
http://localhost:8000/auth/github/start
```

**Expected behavior:**
- Browser redirects to GitHub authorization page
- URL contains: `github.com/login/oauth/authorize`

#### 2.2 Complete Authorization

- Sign in with GitHub if needed
- Authorize the application
- Browser redirects back to callback

**Expected response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": 2,
    "username": "your_github_username",
    "email": "your.email@example.com"
  }
}
```

#### 2.3 Verify in Database

```sql
-- Check second user or linked account
SELECT sa.id, sa.provider, sa.provider_user_id, u.username, u.email 
FROM social_accounts sa 
JOIN users u ON sa.user_id = u.id 
WHERE sa.provider = 'github' 
ORDER BY sa.id DESC LIMIT 1;
```

---

### Test 3: Account Linking ✅

This tests if social login links to an existing account with the same verified email.

#### 3.1 Create Password User First

```bash
curl -X POST http://localhost:8000/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "mutation { register(username: \"testuser\", email: \"your.real.email@gmail.com\", password: \"TestPassword123!\") { user { id username email } token } }"
  }'
```

**Note:** Use the SAME email that your Google account will return.

#### 3.2 Login with Google (Same Email)

Open:
```
http://localhost:8000/auth/google/start
```

Sign in with the Google account that has the same email.

#### 3.3 Verify Account Linking

```sql
-- Should show ONE user with BOTH password and social account
SELECT u.id, u.username, u.email, u.hashed_password IS NOT NULL as has_password,
       COUNT(sa.id) as social_accounts_count
FROM users u
LEFT JOIN social_accounts sa ON u.id = sa.user_id
WHERE u.email = 'your.real.email@gmail.com'
GROUP BY u.id;

-- Show all social accounts for this user
SELECT sa.provider, sa.provider_user_id, sa.email_at_auth
FROM social_accounts sa
JOIN users u ON sa.user_id = u.id
WHERE u.email = 'your.real.email@gmail.com';
```

**Expected:**
- 1 user with `has_password = true`
- `social_accounts_count = 1` (or 2 if you also linked GitHub)

---

### Test 4: Refresh Token Rotation ✅

#### 4.1 Save Access Token and Cookie

From Test 1 or 2, copy:
1. The `access_token` from response
2. The `refresh_token` cookie value (from browser DevTools)

#### 4.2 Call Refresh Endpoint

```bash
# Replace YOUR_REFRESH_TOKEN with actual cookie value
curl -X POST http://localhost:8000/auth/refresh \
  -H "Cookie: refresh_token=YOUR_REFRESH_TOKEN" \
  -v
```

**Expected response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",  // NEW token
  "token_type": "bearer"
}
```

**Check response headers:**
```
Set-Cookie: refresh_token=NEW_TOKEN; HttpOnly; Path=/auth/refresh; SameSite=lax; Max-Age=2592000
```

#### 4.3 Verify Old Token is Invalidated

```bash
# Try using the OLD refresh token again
curl -X POST http://localhost:8000/auth/refresh \
  -H "Cookie: refresh_token=OLD_REFRESH_TOKEN" \
  -v
```

**Expected:**
```json
{
  "detail": "Invalid refresh token"
}
```

Status: 401 Unauthorized

#### 4.4 Check Database

```sql
-- Should only see the NEW token hash
SELECT token_hash, created_at, expires_at 
FROM refresh_tokens 
WHERE user_id = 1 
ORDER BY created_at DESC;
```

**Expected:** Only one token (the new one), old one deleted.

---

### Test 5: Logout ✅

#### 5.1 Logout

```bash
curl -X POST http://localhost:8000/auth/logout \
  -H "Cookie: refresh_token=YOUR_CURRENT_REFRESH_TOKEN" \
  -v
```

**Expected response:**
```json
{
  "message": "Logged out successfully"
}
```

**Check response headers:**
```
Set-Cookie: refresh_token=; Path=/auth/refresh; Max-Age=0
```

#### 5.2 Verify Token is Invalidated

```bash
# Try to refresh with the logged-out token
curl -X POST http://localhost:8000/auth/refresh \
  -H "Cookie: refresh_token=LOGGED_OUT_TOKEN" \
  -v
```

**Expected:**
```json
{
  "detail": "Invalid refresh token"
}
```

#### 5.3 Check Database

```sql
-- Token should be deleted
SELECT COUNT(*) FROM refresh_tokens WHERE token_hash = 'the_hash_of_logged_out_token';
```

**Expected:** 0 rows

---

### Test 6: Access Token Validation ✅

#### 6.1 Decode Access Token

Visit: https://jwt.io/

Paste your access token into the "Encoded" field.

**Expected payload:**
```json
{
  "sub": "1",  // User ID
  "email": "your.email@gmail.com",
  "iat": 1697234567,  // Issued at
  "exp": 1697235467   // Expires (15 minutes later)
}
```

#### 6.2 Use Access Token with GraphQL

```bash
ACCESS_TOKEN="your_actual_access_token_here"

curl -X POST http://localhost:8000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "query": "{ me { id username email } }"
  }'
```

**Expected:** Should return user data if your GraphQL has a `me` query.

---

### Test 7: Error Scenarios ✅

#### 7.1 Missing OAuth Configuration

```bash
# Temporarily unset Google credentials
unset GOOGLE_CLIENT_ID

# Restart server (Ctrl+C, then uvicorn main:app --reload)

# Try to start OAuth
curl http://localhost:8000/auth/google/start
```

**Expected:**
```json
{
  "detail": "Google OAuth not configured"
}
```

Status: 503 Service Unavailable

#### 7.2 Invalid Refresh Token

```bash
curl -X POST http://localhost:8000/auth/refresh \
  -H "Cookie: refresh_token=invalid_token_12345" \
  -v
```

**Expected:**
```json
{
  "detail": "Invalid refresh token"
}
```

Status: 401

#### 7.3 Expired Refresh Token

```sql
-- Manually expire a token
UPDATE refresh_tokens 
SET expires_at = NOW() - INTERVAL '1 day' 
WHERE user_id = 1 
LIMIT 1;
```

```bash
curl -X POST http://localhost:8000/auth/refresh \
  -H "Cookie: refresh_token=TOKEN_YOU_JUST_EXPIRED" \
  -v
```

**Expected:**
```json
{
  "detail": "Refresh token expired"
}
```

---

## 📊 Testing Checklist

Before merging to main, ensure ALL tests pass:

### OAuth Flows
- [ ] Google OAuth start redirects correctly
- [ ] Google OAuth callback returns access token + user
- [ ] Google OAuth sets refresh token cookie
- [ ] GitHub OAuth start redirects correctly
- [ ] GitHub OAuth callback returns access token + user
- [ ] GitHub OAuth sets refresh token cookie

### Database
- [ ] User created with NULL password for social-only accounts
- [ ] Social account record created with correct provider
- [ ] Refresh token record created with hash
- [ ] Account linking works (social + existing email)

### Token Management
- [ ] Access token has 15-minute expiration
- [ ] Refresh token has 30-day expiration
- [ ] Refresh endpoint returns new access token
- [ ] Refresh endpoint rotates refresh token
- [ ] Old refresh token invalidated after rotation
- [ ] Logout deletes refresh token from database
- [ ] Logout clears cookie

### Security
- [ ] State parameter set and validated
- [ ] Email verification enforced (Google)
- [ ] Primary verified email required (GitHub)
- [ ] Refresh token stored hashed (SHA-256)
- [ ] HttpOnly cookie prevents JavaScript access
- [ ] Invalid tokens return 401
- [ ] Expired tokens return 401

### Error Handling
- [ ] Missing OAuth config returns 503
- [ ] Invalid refresh token returns 401
- [ ] Expired refresh token returns 401 and deletes token
- [ ] Missing state cookie returns 400

---

## 🎯 Performance Testing (Optional)

### Test Multiple Sessions

```bash
# Login with Google → Save Token A
# Login with GitHub → Save Token B
# Both should work simultaneously

# Verify database
SELECT u.username, COUNT(rt.id) as active_sessions
FROM users u
JOIN refresh_tokens rt ON u.id = rt.user_id
GROUP BY u.id, u.username;
```

### Test Token Refresh Under Load

```bash
# Use Apache Bench or similar
ab -n 100 -c 10 -H "Cookie: refresh_token=YOUR_TOKEN" \
  -m POST http://localhost:8000/auth/refresh
```

---

## 🐛 Troubleshooting

### "Redirect URI mismatch"
**Fix:** Ensure OAuth provider config EXACTLY matches `http://localhost:8000/auth/{provider}/callback`

### "Email not verified"
**Fix:** Verify your email with the OAuth provider first

### "Invalid state" or "Missing state cookie"
**Fix:** 
- Clear browser cookies
- Ensure cookies are enabled
- Complete OAuth flow within 10 minutes

### "Database connection failed"
**Fix:** Verify `DATABASE_URL` is correct and accessible

### Refresh token not working
**Fix:**
- Ensure `credentials: 'include'` when testing from frontend
- Verify cookie path is `/auth/refresh`
- Check CORS allows credentials

---

## ✅ Final Verification

If all tests pass, run this final check:

```bash
# Check for any errors in server logs
# Terminal 1 should show no errors during tests

# Verify all tables exist
psql $DATABASE_URL -c "\dt"
```

Expected tables:
```
 alembic_version
 users
 social_accounts
 refresh_tokens
```

```bash
# Check table contents
psql $DATABASE_URL -c "SELECT COUNT(*) as users FROM users;"
psql $DATABASE_URL -c "SELECT COUNT(*) as social_accounts FROM social_accounts;"
psql $DATABASE_URL -c "SELECT COUNT(*) as refresh_tokens FROM refresh_tokens;"
```

---

## 🚀 Ready to Merge?

If ALL tests pass ✅, you're ready to merge to main:

```bash
git checkout main
git merge implement-oauth-setup
git push origin main
```

Then update production environment variables in Render dashboard with your PRODUCTION OAuth credentials (different redirect URIs!).

---

## 📝 Test Results Template

Copy this and fill in your results:

```
OAUTH TESTING RESULTS - implement-oauth-setup branch
Date: [DATE]
Tester: [YOUR NAME]

✅ = Pass | ❌ = Fail | ⚠️ = Partial

[ ] Google OAuth Flow
[ ] GitHub OAuth Flow
[ ] Account Linking
[ ] Refresh Token Rotation
[ ] Logout Functionality
[ ] Database Records Created
[ ] Access Token Format Correct
[ ] Error Handling Works

Notes:
[Add any issues or observations here]

Ready to merge: YES / NO
```
