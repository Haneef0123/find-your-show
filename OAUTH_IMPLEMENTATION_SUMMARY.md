# OAuth Implementation Summary

## What Was Built

A complete OAuth authentication system supporting Google and GitHub social login with secure token management.

## Files Created/Modified

### New Files
1. **`app/api/oauth.py`** (320 lines)
   - OAuth router with Google and GitHub integration
   - State-based CSRF protection
   - Account linking logic (social → existing email)
   - Refresh token rotation
   - Device session tracking

2. **`OAUTH_SETUP.md`** (comprehensive setup guide)
   - Provider configuration steps
   - API endpoint documentation
   - Frontend integration examples
   - Security best practices
   - Troubleshooting guide

3. **`alembic/versions/2025_10_13_2209-7cd4802decb7_add_social_accounts_and_refresh_tokens_.py`**
   - Migration for `social_accounts` table
   - Migration for `refresh_tokens` table
   - Made `users.hashed_password` nullable for social-only accounts

### Modified Files

1. **`requirements.txt`**
   - Added `authlib==1.3.2` (OAuth client library)
   - Added `itsdangerous==2.2.0` (secure token utilities)

2. **`app/models.py`**
   - **`User` model**: Added relationships for social accounts and refresh tokens; made `hashed_password` nullable
   - **`SocialAccount` model** (NEW): Links providers (google/github) to users
   - **`RefreshToken` model** (NEW): Stores hashed refresh tokens with device info

3. **`app/core/config.py`**
   - Added OAuth settings: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
   - Added `OAUTH_REDIRECT_URI` for callback configuration
   - Added `REFRESH_TOKEN_EXPIRE_DAYS` (default: 30)

4. **`app/core/security.py`**
   - Changed access token expiration: 1440 minutes → **15 minutes** (short-lived)
   - Added `create_refresh_token()`: Generate cryptographically secure random tokens
   - Added `hash_refresh_token()`: SHA-256 hashing for storage
   - Added `verify_refresh_token()`: Validate token against hash
   - Added `get_refresh_token_expire_time()`: Calculate expiration (30 days)

5. **`main.py`**
   - Registered `oauth_router` for `/auth/*` endpoints

## Database Schema Changes

### `social_accounts` Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | integer | PK |
| user_id | integer | FK → users.id (CASCADE) |
| provider | varchar(32) | NOT NULL |
| provider_user_id | varchar(128) | NOT NULL |
| email_at_auth | varchar(255) | nullable |
| created_at | timestamp tz | default now() |

**Unique Constraint**: `(provider, provider_user_id)`

### `refresh_tokens` Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | integer | PK |
| user_id | integer | FK → users.id (CASCADE) |
| token_hash | varchar(255) | UNIQUE, NOT NULL |
| created_at | timestamp tz | default now() |
| expires_at | timestamp tz | NOT NULL |
| user_agent | varchar(512) | nullable |
| ip_address | varchar(45) | nullable (IPv6 support) |

### `users` Table Changes
- `hashed_password`: Changed from `NOT NULL` → **nullable** (allows social-only accounts)

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/auth/google/start` | Initiate Google OAuth flow |
| GET | `/auth/github/start` | Initiate GitHub OAuth flow |
| GET | `/auth/google/callback` | Handle Google authorization response |
| GET | `/auth/github/callback` | Handle GitHub authorization response |
| POST | `/auth/refresh` | Refresh access token using cookie |
| POST | `/auth/logout` | Invalidate refresh token & clear cookie |

## Authentication Flow

### Social Login
```
1. User clicks "Continue with Google"
2. Frontend redirects to: GET /auth/google/start
3. Backend generates state token, stores in cookie
4. Backend redirects user to Google authorization page
5. User authorizes app on Google
6. Google redirects back to: GET /auth/google/callback?code=...&state=...
7. Backend validates state, exchanges code for token
8. Backend fetches user info from Google
9. Backend checks if social account exists:
   - Exists → Login user
   - Email exists → Link social account to user
   - New → Create user + social account
10. Backend returns: { access_token, user }
11. Backend sets HttpOnly cookie with refresh token
```

### Token Refresh
```
1. Access token expires (15 minutes)
2. Frontend calls: POST /auth/refresh (with cookie)
3. Backend validates refresh token hash
4. Backend deletes old refresh token
5. Backend creates new refresh token (rotation)
6. Backend returns new access token
7. Backend sets new refresh token cookie
```

## Security Features

### 1. CSRF Protection
- Random state parameter generated per OAuth flow
- State stored in secure cookie (10-minute TTL)
- Validated on callback before processing

### 2. Token Security
- **Access tokens**: Short-lived (15 min), stored in memory/localStorage
- **Refresh tokens**: Long-lived (30 days), HttpOnly secure cookies
- **Hashing**: Refresh tokens hashed with SHA-256 before DB storage
- **Rotation**: New refresh token issued on each refresh, old one invalidated

### 3. Cookie Configuration
```python
httponly=True          # JavaScript cannot access
secure=(production)    # HTTPS only in production
samesite="lax"        # CSRF mitigation
max_age=30_days       # Automatic expiration
path="/auth/refresh"  # Scoped to refresh endpoint
```

### 4. Email Verification
- **Google**: Requires `email_verified` claim from ID token
- **GitHub**: Requires primary verified email from `/user/emails` API
- Prevents account hijacking via unverified emails

### 5. Account Linking
- Safe linking: Only links if email matches AND is verified
- Prevents: Attacker creating social account with victim's unverified email
- Allows: User to add multiple auth methods to one account

### 6. Device Tracking
- Stores `user_agent` and `ip_address` per refresh token
- Enables future session management UI
- Supports anomaly detection

## Configuration Required

### Environment Variables
```bash
# OAuth Credentials
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxx
GITHUB_CLIENT_ID=Iv1.xxx
GITHUB_CLIENT_SECRET=xxx

# Redirect URI base (no trailing slash)
OAUTH_REDIRECT_URI=http://localhost:8000  # Development
OAUTH_REDIRECT_URI=https://find-your-show.onrender.com  # Production

# Token Settings (optional, has defaults)
REFRESH_TOKEN_EXPIRE_DAYS=30

# Existing
JWT_SECRET_KEY=your-secret-key
DATABASE_URL=postgresql+asyncpg://...
```

### Provider Configuration

#### Google Cloud Console
1. Create OAuth 2.0 Client ID
2. Add authorized redirect URI: `{OAUTH_REDIRECT_URI}/auth/google/callback`
3. Enable scopes: `openid`, `email`, `profile`

#### GitHub Developer Settings
1. Register new OAuth App
2. Set Authorization callback URL: `{OAUTH_REDIRECT_URI}/auth/github/callback`
3. Enable scope: `user:email`

## Frontend Integration Example

```typescript
// Login
const loginWithGoogle = () => {
  window.location.href = `${API_URL}/auth/google/start`;
};

// After callback (extract from URL or response)
const handleCallback = (accessToken: string) => {
  // Store in memory or React state (NOT localStorage for best security)
  setAccessToken(accessToken);
  
  // Use for authenticated requests
  fetch(`${API_URL}/graphql`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });
};

// Auto-refresh on 401
const refreshToken = async () => {
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include'  // Send cookies
  });
  
  if (res.ok) {
    const { access_token } = await res.json();
    setAccessToken(access_token);
    return access_token;
  }
  
  // Refresh failed, redirect to login
  window.location.href = '/login';
};

// Logout
const logout = async () => {
  await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include'
  });
  setAccessToken(null);
};
```

## Testing Checklist

### Local Testing
- [ ] Install dependencies: `pip install authlib itsdangerous`
- [ ] Run migration: `alembic upgrade head`
- [ ] Set environment variables (see above)
- [ ] Start server: `uvicorn main:app --reload`
- [ ] Test Google login flow
- [ ] Test GitHub login flow
- [ ] Test account linking (create password user, then link social)
- [ ] Test refresh token endpoint
- [ ] Test logout

### Production Deployment
1. **Set environment variables** in Render dashboard:
   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   GITHUB_CLIENT_ID=...
   GITHUB_CLIENT_SECRET=...
   OAUTH_REDIRECT_URI=https://find-your-show.onrender.com
   ```

2. **Update OAuth provider configs**:
   - Google Cloud Console → Add production callback URI
   - GitHub OAuth App → Add production callback URL

3. **Deploy** (Render auto-deploys on push if connected)

4. **Test** production flows

## Metrics to Monitor

- OAuth success rate per provider
- Token refresh frequency
- Average session duration
- Failed login attempts
- Ratio of social vs password signups
- Account linking events
- Expired token cleanup (future cron job)

## Future Enhancements

### Phase 1 (Short-term)
- [ ] Email verification for password users
- [ ] Rate limiting on auth endpoints (use `slowapi`)
- [ ] Audit log for login events
- [ ] Cleanup job for expired refresh tokens

### Phase 2 (Medium-term)
- [ ] Session management UI (view/revoke active sessions)
- [ ] Add Discord OAuth (for community features)
- [ ] Add Apple Sign-In (for iOS app)
- [ ] Password reset flow

### Phase 3 (Long-term)
- [ ] Two-factor authentication (TOTP)
- [ ] WebAuthn/Passkeys support
- [ ] Magic link authentication
- [ ] Organization/team support (if B2B)

## Migration Status

**Migration Version**: `7cd4802decb7`

**Applied**: ✅ (verified via `alembic upgrade head`)

**Tables Created**:
- `social_accounts` (6 columns, 1 unique constraint)
- `refresh_tokens` (7 columns, 1 unique constraint)

**Schema Verified**: ✅ (confirmed via database query)

## Commit Information

**Branch**: `implement-oauth-setup`  
**Commit**: `41a6e95`  
**Message**: "feat: implement OAuth authentication with Google and GitHub"

**Changes**:
- 8 files changed
- 854 insertions
- 4 deletions

## Next Steps

1. **Merge to main**:
   ```bash
   git checkout main
   git merge implement-oauth-setup
   git push origin main
   ```

2. **Deploy to production**:
   - Render will auto-deploy
   - Migration runs automatically via Dockerfile

3. **Configure OAuth providers**:
   - Add production callback URIs
   - Set environment variables in Render

4. **Update frontend**:
   - Add "Continue with Google/GitHub" buttons
   - Implement callback handling
   - Add token refresh logic
   - Handle logout

5. **Test end-to-end**:
   - Create test accounts
   - Verify account linking
   - Test token refresh
   - Test logout

## Documentation

- **Setup Guide**: `OAUTH_SETUP.md`
- **This Summary**: Implementation details and configuration
- **API Docs**: Available at `/docs` (FastAPI auto-generated)

## Support

If you encounter issues:
1. Check `OAUTH_SETUP.md` troubleshooting section
2. Verify environment variables are set correctly
3. Ensure OAuth provider callback URIs match exactly
4. Check server logs for detailed error messages
5. Verify database migration applied successfully

---

**Implementation Status**: ✅ Complete  
**Migration Status**: ✅ Applied  
**Documentation**: ✅ Complete  
**Ready for Deployment**: ✅ Yes
