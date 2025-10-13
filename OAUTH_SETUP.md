# OAuth Authentication Setup Guide

This guide covers setting up Google and GitHub OAuth authentication for the Time-Fit TV application.

## Overview

The application now supports three authentication methods:
1. **Username/Password** (existing)
2. **Google OAuth** (new)
3. **GitHub OAuth** (new)

All methods can coexist, and users can link multiple authentication providers to a single account.

## Features

- **Social Login**: Quick sign-in with Google or GitHub
- **Account Linking**: Automatically links social accounts to existing email addresses
- **Refresh Tokens**: Secure, rotating refresh tokens with 30-day expiration
- **Multi-Device Support**: Track and manage sessions across devices
- **Short-Lived Access Tokens**: 15-minute access tokens for enhanced security
- **HttpOnly Cookies**: Refresh tokens stored in secure cookies

## Backend Setup

### 1. Install Dependencies

Dependencies are already added to `requirements.txt`:
```bash
pip install authlib itsdangerous cryptography
```

### 2. Configure OAuth Providers

#### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Google+ API"
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Set Application Type: "Web application"
6. Add Authorized Redirect URIs:
   - Development: `http://localhost:8000/auth/google/callback`
   - Production: `https://your-domain.com/auth/google/callback`
7. Copy the Client ID and Client Secret

#### GitHub OAuth Setup

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in:
   - Application name: "Time-Fit TV"
   - Homepage URL: Your app URL
   - Authorization callback URL:
     - Development: `http://localhost:8000/auth/github/callback`
     - Production: `https://your-domain.com/auth/github/callback`
4. Copy the Client ID and generate a Client Secret

### 3. Environment Variables

Add to your `.env` file:

```bash
# OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GITHUB_CLIENT_ID=your_github_client_id_here
GITHUB_CLIENT_SECRET=your_github_client_secret_here
OAUTH_REDIRECT_URI=http://localhost:8000  # Change in production

# Token Configuration
REFRESH_TOKEN_EXPIRE_DAYS=30

# Existing settings
JWT_SECRET_KEY=your_jwt_secret_key
DATABASE_URL=your_database_url
```

### 4. Run Database Migration

```bash
alembic upgrade head
```

This creates two new tables:
- `social_accounts`: Links social provider accounts to users
- `refresh_tokens`: Stores hashed refresh tokens for session management

## API Endpoints

### OAuth Flow

#### 1. Start OAuth Flow
```
GET /auth/{provider}/start
```

Parameters:
- `provider`: Either "google" or "github"

Response: 302 redirect to provider's authorization page

Example:
```
GET http://localhost:8000/auth/google/start
```

#### 2. OAuth Callback (handled automatically)
```
GET /auth/{provider}/callback
```

The OAuth provider redirects here after user authorization. Returns:

```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

Sets a secure HttpOnly cookie with the refresh token.

#### 3. Refresh Access Token
```
POST /auth/refresh
```

Uses the refresh token from the cookie to issue a new access token.

Response:
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer"
}
```

#### 4. Logout
```
POST /auth/logout
```

Invalidates the refresh token and clears the cookie.

Response:
```json
{
  "message": "Logged out successfully"
}
```

## Frontend Integration

### React/Next.js Example

```typescript
// Login with Google
const loginWithGoogle = () => {
  window.location.href = `${API_BASE_URL}/auth/google/start`;
};

// Login with GitHub
const loginWithGitHub = () => {
  window.location.href = `${API_BASE_URL}/auth/github/start`;
};

// Handle callback (on callback page)
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const accessToken = params.get('access_token');
  
  if (accessToken) {
    // Store in memory or state (NOT localStorage for security)
    setAccessToken(accessToken);
    
    // Redirect to app
    router.push('/dashboard');
  }
}, []);

// Refresh token
const refreshAccessToken = async () => {
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include', // Important: sends cookies
  });
  
  if (response.ok) {
    const data = await response.json();
    setAccessToken(data.access_token);
    return data.access_token;
  }
  
  throw new Error('Token refresh failed');
};

// Logout
const logout = async () => {
  await fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
  
  setAccessToken(null);
  router.push('/login');
};
```

### UI Components

```tsx
// Login buttons
<button onClick={loginWithGoogle}>
  <img src="/google-icon.svg" alt="Google" />
  Continue with Google
</button>

<button onClick={loginWithGitHub}>
  <img src="/github-icon.svg" alt="GitHub" />
  Continue with GitHub
</button>
```

## Security Features

### 1. State Parameter (CSRF Protection)
- Random state token generated and stored in cookie
- Validated on callback to prevent CSRF attacks

### 2. Refresh Token Rotation
- New refresh token issued on each refresh
- Old token invalidated immediately
- Prevents token replay attacks

### 3. Token Hashing
- Refresh tokens hashed with SHA-256 before storage
- Plain tokens never stored in database

### 4. Short-Lived Access Tokens
- 15-minute expiration reduces attack window
- Automatically refreshed via refresh token

### 5. HttpOnly Cookies
- Refresh tokens stored in HttpOnly cookies
- JavaScript cannot access the token
- Prevents XSS attacks

### 6. Device Tracking
- User agent and IP address logged per session
- Enables session management and anomaly detection

### 7. Email Verification
- Google: Requires `email_verified` claim
- GitHub: Requires primary verified email
- Prevents unauthorized account creation

## Account Linking

The system automatically links social accounts to existing users:

1. **Existing Social Account**: User is logged in immediately
2. **Email Match**: Social account linked to existing user with that email
3. **New User**: New account created with social identity

Users can have multiple authentication methods:
- Password + Google
- Password + GitHub
- Google + GitHub
- All three

## Rate Limiting (Recommended)

Add rate limiting to prevent abuse:

```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@router.get("/{provider}/start")
@limiter.limit("10/minute")
async def oauth_start(request: Request, provider: str):
    # ... existing code
```

## Monitoring

Track these metrics:
- OAuth success/failure rates per provider
- Token refresh frequency
- Session duration
- Failed login attempts
- Device distribution

## Troubleshooting

### "OAuth not configured" error
- Ensure `GOOGLE_CLIENT_ID` or `GITHUB_CLIENT_ID` is set
- Check environment variables are loaded

### "Email not verified" error
- User must verify email with OAuth provider first
- For GitHub, ensure they have a verified primary email

### Redirect URI mismatch
- OAuth provider callback URI must EXACTLY match configured URI
- Include or exclude trailing slashes consistently
- Match protocol (http vs https)

### Refresh token not working
- Ensure `credentials: 'include'` in fetch requests
- Check CORS allows credentials
- Verify cookie domain matches

### State cookie missing
- May expire (10-minute TTL)
- User must complete OAuth flow quickly
- Check browser allows cookies

## Production Checklist

- [ ] Set `APP_ENV=production` in environment
- [ ] Use HTTPS for all OAuth redirects
- [ ] Configure production OAuth redirect URIs in provider dashboards
- [ ] Set strong `JWT_SECRET_KEY`
- [ ] Enable CORS only for your frontend domain
- [ ] Set up rate limiting
- [ ] Enable monitoring and alerting
- [ ] Test account linking scenarios
- [ ] Test token refresh flow
- [ ] Test multi-device sessions
- [ ] Configure refresh token cleanup job (delete expired tokens)

## Next Steps

1. **Add More Providers**: Discord, Apple, Microsoft
2. **Session Management UI**: Let users view/revoke active sessions
3. **Email Verification**: For password-based accounts
4. **Two-Factor Authentication**: For enhanced security
5. **WebAuthn/Passkeys**: Modern passwordless authentication
6. **Social Features**: Friend linking, shared schedules
