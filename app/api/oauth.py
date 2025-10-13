from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import RedirectResponse, JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from authlib.integrations.starlette_client import OAuth
from datetime import datetime
import secrets

from app.database import get_session
from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_refresh_token,
    verify_refresh_token,
    get_refresh_token_expire_time,
)
from app.models import User, SocialAccount, RefreshToken

router = APIRouter(prefix="/auth", tags=["authentication"])

# Initialize OAuth
oauth = OAuth()

# Register Google OAuth
if settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET:
    oauth.register(
        name="google",
        server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
        client_id=settings.GOOGLE_CLIENT_ID,
        client_secret=settings.GOOGLE_CLIENT_SECRET,
        client_kwargs={"scope": "openid email profile"},
    )

# Register GitHub OAuth
if settings.GITHUB_CLIENT_ID and settings.GITHUB_CLIENT_SECRET:
    oauth.register(
        name="github",
        client_id=settings.GITHUB_CLIENT_ID,
        client_secret=settings.GITHUB_CLIENT_SECRET,
        authorize_url="https://github.com/login/oauth/authorize",
        authorize_params=None,
        access_token_url="https://github.com/login/oauth/access_token",
        access_token_params=None,
        client_kwargs={"scope": "user:email"},
    )

STATE_COOKIE = "oauth_state"
REFRESH_TOKEN_COOKIE = "refresh_token"


@router.get("/{provider}/start")
async def oauth_start(provider: str, request: Request):
    """Initiate OAuth flow for Google or GitHub"""
    if provider not in ["google", "github"]:
        raise HTTPException(status_code=400, detail="Unsupported provider")
    
    if provider == "google" and not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=503, detail="Google OAuth not configured")
    if provider == "github" and not settings.GITHUB_CLIENT_ID:
        raise HTTPException(status_code=503, detail="GitHub OAuth not configured")
    
    # Generate state for CSRF protection
    state = secrets.token_urlsafe(32)
    
    # Build redirect URI
    redirect_uri = f"{settings.OAUTH_REDIRECT_URI}/auth/{provider}/callback"
    
    # Create authorization redirect
    client = getattr(oauth, provider)
    redirect_response = await client.authorize_redirect(request, redirect_uri, state=state)
    
    # Store state in secure cookie
    redirect_response.set_cookie(
        key=STATE_COOKIE,
        value=state,
        httponly=True,
        secure=settings.APP_ENV == "production",
        samesite="lax",
        max_age=600,  # 10 minutes
    )
    
    return redirect_response


@router.get("/{provider}/callback")
async def oauth_callback(
    provider: str,
    request: Request,
    session: AsyncSession = Depends(get_session),
):
    """Handle OAuth callback and create/login user"""
    if provider not in ["google", "github"]:
        raise HTTPException(status_code=400, detail="Unsupported provider")
    
    # Verify state
    state_cookie = request.cookies.get(STATE_COOKIE)
    if not state_cookie:
        raise HTTPException(status_code=400, detail="Missing state cookie")
    
    try:
        # Exchange authorization code for token
        client = getattr(oauth, provider)
        token = await client.authorize_access_token(request)
        
        # Get user info based on provider
        if provider == "google":
            userinfo = token.get("userinfo")
            if not userinfo:
                userinfo = await client.parse_id_token(token)
            
            provider_user_id = userinfo.get("sub")
            email = userinfo.get("email")
            email_verified = userinfo.get("email_verified", False)
            username = userinfo.get("name") or email.split("@")[0]
            
            if not email or not email_verified:
                raise HTTPException(status_code=400, detail="Email not verified with Google")
        
        elif provider == "github":
            # Get user info from GitHub
            resp = await client.get("https://api.github.com/user", token=token)
            user_data = resp.json()
            provider_user_id = str(user_data.get("id"))
            username = user_data.get("login")
            
            # Get primary verified email
            email_resp = await client.get("https://api.github.com/user/emails", token=token)
            emails = email_resp.json()
            primary_email = next(
                (e for e in emails if e.get("primary") and e.get("verified")),
                None
            )
            
            if not primary_email:
                raise HTTPException(status_code=400, detail="No verified email found in GitHub account")
            
            email = primary_email.get("email")
        
        # Check if social account exists
        result = await session.execute(
            select(SocialAccount)
            .where(
                SocialAccount.provider == provider,
                SocialAccount.provider_user_id == provider_user_id
            )
        )
        social_account = result.scalar_one_or_none()
        
        if social_account:
            # Existing social account - login
            user = social_account.user
        else:
            # Check if user exists by email
            result = await session.execute(
                select(User).where(User.email == email)
            )
            user = result.scalar_one_or_none()
            
            if user:
                # Link social account to existing user
                social_account = SocialAccount(
                    user_id=user.id,
                    provider=provider,
                    provider_user_id=provider_user_id,
                    email_at_auth=email,
                )
                session.add(social_account)
            else:
                # Create new user
                # Ensure unique username
                base_username = username
                counter = 1
                while True:
                    result = await session.execute(
                        select(User).where(User.username == username)
                    )
                    if not result.scalar_one_or_none():
                        break
                    username = f"{base_username}{counter}"
                    counter += 1
                
                user = User(
                    username=username,
                    email=email,
                    hashed_password=None,  # Social-only account
                )
                session.add(user)
                await session.flush()
                
                # Create social account
                social_account = SocialAccount(
                    user_id=user.id,
                    provider=provider,
                    provider_user_id=provider_user_id,
                    email_at_auth=email,
                )
                session.add(social_account)
        
        await session.commit()
        await session.refresh(user)
        
        # Create tokens
        access_token = create_access_token({"sub": str(user.id), "email": user.email})
        refresh_token_value = create_refresh_token()
        refresh_token_hash_value = hash_refresh_token(refresh_token_value)
        
        # Store refresh token in database
        refresh_token_record = RefreshToken(
            user_id=user.id,
            token_hash=refresh_token_hash_value,
            expires_at=get_refresh_token_expire_time(),
            user_agent=request.headers.get("user-agent"),
            ip_address=request.client.host if request.client else None,
        )
        session.add(refresh_token_record)
        await session.commit()
        
        # Create response with tokens
        response = JSONResponse(
            content={
                "access_token": access_token,
                "token_type": "bearer",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                }
            }
        )
        
        # Set refresh token in HttpOnly cookie
        response.set_cookie(
            key=REFRESH_TOKEN_COOKIE,
            value=refresh_token_value,
            httponly=True,
            secure=settings.APP_ENV == "production",
            samesite="lax",
            max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
            path="/auth/refresh",
        )
        
        # Clear state cookie
        response.delete_cookie(STATE_COOKIE)
        
        return response
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"OAuth authentication failed: {str(e)}")


@router.post("/refresh")
async def refresh_access_token(
    request: Request,
    session: AsyncSession = Depends(get_session),
):
    """Refresh access token using refresh token"""
    refresh_token_value = request.cookies.get(REFRESH_TOKEN_COOKIE)
    
    if not refresh_token_value:
        raise HTTPException(status_code=401, detail="Refresh token not found")
    
    refresh_token_hash_value = hash_refresh_token(refresh_token_value)
    
    # Find refresh token in database
    result = await session.execute(
        select(RefreshToken)
        .where(RefreshToken.token_hash == refresh_token_hash_value)
    )
    refresh_token_record = result.scalar_one_or_none()
    
    if not refresh_token_record:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    
    # Check if expired
    if refresh_token_record.expires_at < datetime.utcnow():
        await session.delete(refresh_token_record)
        await session.commit()
        raise HTTPException(status_code=401, detail="Refresh token expired")
    
    # Get user
    user = refresh_token_record.user
    
    # Rotate refresh token (delete old, create new)
    await session.delete(refresh_token_record)
    
    new_refresh_token_value = create_refresh_token()
    new_refresh_token_hash = hash_refresh_token(new_refresh_token_value)
    
    new_refresh_token_record = RefreshToken(
        user_id=user.id,
        token_hash=new_refresh_token_hash,
        expires_at=get_refresh_token_expire_time(),
        user_agent=request.headers.get("user-agent"),
        ip_address=request.client.host if request.client else None,
    )
    session.add(new_refresh_token_record)
    await session.commit()
    
    # Create new access token
    access_token = create_access_token({"sub": str(user.id), "email": user.email})
    
    response = JSONResponse(
        content={
            "access_token": access_token,
            "token_type": "bearer",
        }
    )
    
    # Set new refresh token cookie
    response.set_cookie(
        key=REFRESH_TOKEN_COOKIE,
        value=new_refresh_token_value,
        httponly=True,
        secure=settings.APP_ENV == "production",
        samesite="lax",
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/auth/refresh",
    )
    
    return response


@router.post("/logout")
async def logout(
    request: Request,
    session: AsyncSession = Depends(get_session),
):
    """Logout user by invalidating refresh token"""
    refresh_token_value = request.cookies.get(REFRESH_TOKEN_COOKIE)
    
    if refresh_token_value:
        refresh_token_hash_value = hash_refresh_token(refresh_token_value)
        
        # Delete refresh token from database
        result = await session.execute(
            select(RefreshToken)
            .where(RefreshToken.token_hash == refresh_token_hash_value)
        )
        refresh_token_record = result.scalar_one_or_none()
        
        if refresh_token_record:
            await session.delete(refresh_token_record)
            await session.commit()
    
    response = JSONResponse(content={"message": "Logged out successfully"})
    response.delete_cookie(REFRESH_TOKEN_COOKIE, path="/auth/refresh")
    
    return response
