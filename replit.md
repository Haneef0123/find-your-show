# Time-Fit TV

## Overview
Time-Fit TV is a full-stack web application that provides personalized TV show recommendations based on available time. Users can input how much time they have, and the app will recommend shows with episode runtimes that fit their schedule.

## Technology Stack

### Backend
- **Framework**: FastAPI (Python)
- **GraphQL**: Strawberry GraphQL
- **Authentication**: JWT (JSON Web Tokens) with bcrypt password hashing
- **API Integration**: 
  - Trakt TV API for show metadata (titles, runtimes, IDs)
  - Fanart.tv API for TV show posters and artwork
- **Server**: Uvicorn (ASGI)

### Frontend
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS (mobile-first design)
- **GraphQL Client**: Apollo Client
- **Forms**: React Hook Form with Zod validation
- **Animations**: Framer Motion
- **Fonts**: Inter and Poppins (Google Fonts)

## Architecture

### Project Structure
```
/
├── app/                    # Backend Python application
│   ├── api/               # API routes and schema
│   ├── core/              # Core utilities (config, security, context)
│   ├── graphql/           # GraphQL types, queries, mutations
│   └── services/          # External service integrations (Trakt)
├── frontend/              # Next.js frontend application
│   ├── app/               # Next.js app directory
│   ├── components/        # React components
│   ├── lib/               # Utilities and GraphQL setup
│   └── public/            # Static assets
└── main.py                # FastAPI entry point
```

### Features Implemented
1. **User Authentication**
   - Registration with username, email, and password
   - Login with JWT token generation
   - Protected routes and resolvers

2. **TV Show Recommendations**
   - Time-based filtering (episodes that fit available time)
   - Genre filtering (optional) - 14 genres including Action, Comedy, Drama, Sci-Fi, Thriller, etc.
   - Integration with Trakt API (popular endpoint with genre support)
   - Loading skeletons for better perceived performance during API calls
   - Clickable show cards for detailed information

3. **Show Details Page**
   - Comprehensive show information (title, year, overview, ratings)
   - Full cast list with character names and episode counts
   - Crew information organized by department (directing, writing, production)
   - Season breakdown with episode counts and ratings
   - Network, country, language, and certification details
   - Links to trailers and official websites
   - Beautiful responsive design with hero image

4. **Responsive Design**
   - Mobile-first approach
   - Touch-friendly interface
   - Responsive layouts for mobile, tablet, and desktop

5. **SEO Optimization**
   - Server-side rendering (SSR) support
   - Meta tags and Open Graph support
   - XML sitemap generation
   - robots.txt configuration
   - PWA manifest

### Color Palette
- **Primary Blue**: #5B8DBE (soft blue)
- **Coral Accent**: #F4A89E (coral/salmon)
- **Navy**: #1E3A5F (navy blue)
- **Cream Background**: #F5F1E8 (beige/cream)

## Environment Variables

### Backend (Replit Secrets)
**Required:**
- `DATABASE_URL` - PostgreSQL database connection URL (auto-configured by Replit)
- `TRAKT_CLIENT_ID` - Trakt API Client ID
- `TRAKT_CLIENT_SECRET` - Trakt API Client Secret
- `FANART_API_KEY` - Fanart.tv API key for TV show posters
- `JWT_SECRET_KEY` - Secret key for JWT token signing (generate random 32+ character string)

**Database (Auto-configured):**
- `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGHOST` - PostgreSQL connection details

### Frontend (.env.local)
- `NEXT_PUBLIC_GRAPHQL_URL` - GraphQL API endpoint URL (uses Next.js proxy to backend)

## Workflows

### Backend Workflow
- **Command**: `uvicorn main:app --host 0.0.0.0 --port 8000`
- **Port**: 8000
- **Purpose**: Runs the FastAPI GraphQL API server

### Frontend Workflow
- **Command**: `cd frontend && npm run dev`
- **Port**: 5000
- **Purpose**: Runs the Next.js development server

## API Endpoints

### GraphQL Endpoint
- **URL**: `/graphql`
- **Interactive Interface**: GraphiQL available at `/graphql`

### GraphQL Operations

#### Public Endpoints (No Authentication Required)
1. **recommendations(timeAvailable: Int!, genre: String)** - Get TV shows by runtime and optional genre. Supported genres: action, adventure, animation, comedy, crime, documentary, drama, fantasy, horror, mystery, romance, science-fiction, thriller

#### Protected Endpoints (Authentication Required)
**Mutations:**
1. **registerUser** - Register a new user account
2. **login** - Authenticate and receive JWT token

**Queries:**
1. **me** - Get current authenticated user profile

## Current State
- ✅ Backend FastAPI server running with Strawberry GraphQL
- ✅ Trakt API integration for TV show data
- ✅ JWT authentication with bcrypt password hashing
- ✅ Next.js frontend with TypeScript and Tailwind CSS
- ✅ Mobile-responsive design system
- ✅ SEO optimization (meta tags, sitemap, robots.txt)
- ✅ Apollo Client GraphQL integration
- ✅ Authentication flow (login/register pages)
- ✅ Home page with time-based recommendations

## Production Features

### Database Persistence
- **PostgreSQL Integration**: Users are stored in PostgreSQL database with proper async SQLAlchemy models
- **Session Management**: Async database sessions with proper lifecycle management
- **Connection Handling**: Optimized connection pooling with pre-ping and SSL support

### API Performance & Caching
- **In-Memory Cache**: LRU cache with 1000-entry limit and TTL-based eviction
- **Trakt API Caching**: 10-minute TTL for show recommendations by runtime
- **Fanart Caching**: 1-hour TTL for poster URLs, 60-second negative caching for errors
- **Cache Hit/Miss Logging**: Detailed logging for monitoring cache performance

### Monitoring & Health
- **Health Check Endpoint**: `/health` endpoint for monitoring system status
- **Structured Logging**: Cache hits, misses, and API errors logged for observability

### Deployment Orchestration
- **Startup Script**: `start.sh` ensures proper service initialization order
  - Starts FastAPI backend first on port 8000
  - Polls `/health` endpoint until backend is ready (max 30 retries)
  - Then starts Next.js frontend on port 5000
  - Prevents ECONNREFUSED errors from race conditions
- **Production Configuration**:
  - Deployment target: Autoscale
  - Build command: `cd frontend && npm run build`
  - Run command: `bash start.sh` (uses explicit bash interpreter to avoid permission issues)
  - Next.js proxy routes `/api/graphql` to backend at `http://127.0.0.1:8000/graphql`

## Recent Changes (October 13, 2025)
- **Added Loading Skeletons & Show Details Page** 📺
  - Implemented animated skeleton loaders for better perceived performance
  - Show cards now display loading placeholders during API calls
  - Created comprehensive show details page at `/show/[id]`
  - Show cards are now clickable and navigate to details page
  - Details page includes: full cast, crew by department, season breakdown
  - Extended Trakt API service with show details, cast/crew, and seasons endpoints
  - All show data cached for 1 hour for optimal performance
  - GraphQL schema extended with `showDetails` query and supporting types

- **Added Genre Filtering** 🎬
  - Users can now filter recommendations by genre (14 genres available)
  - Genres: action, adventure, animation, comedy, crime, documentary, drama, fantasy, horror, mystery, romance, science-fiction, thriller
  - Mobile-friendly genre dropdown selector on homepage
  - Backend switched to Trakt popular endpoint (supports genre filtering)
  - Cache properly isolates results by genre for performance
  - GraphQL schema extended with optional `genre` parameter
  - Backward compatible - existing queries work without genre parameter

- **Fixed Production Deployment** 🚀
  - Updated run command to use `bash start.sh` instead of `./start.sh`
  - Eliminates permission denied errors (exit status 126) in production
  - More robust and portable approach using explicit bash interpreter
  - Production-ready deployment configuration now stable

## Changes (October 12, 2025)
- Switched from TMDB API to Trakt API for TV show data
- **Integrated Fanart.tv for TV show posters** (TMDB blocked in India)
  - Created fanart_service.py for poster fetching
  - Concurrent poster loading with asyncio.gather (sub-10s for 10 shows)
  - Shared HTTP client for optimal performance
  - Safe emoji fallback (📺) for shows without posters
- Implemented complete authentication system with JWT
- Built responsive frontend with Next.js 14 and Tailwind CSS
- Added SEO features including sitemap and meta tags
- Configured mobile-first responsive design
- Set up Apollo Client for GraphQL communication
- **Migrated to production-ready PostgreSQL database**
  - Replaced in-memory storage with async SQLAlchemy models
  - Proper session lifecycle management and connection pooling
- **Implemented production-grade API caching**
  - LRU cache with 1000-entry limit and TTL-based eviction
  - Trakt API: 10-minute cache, Fanart API: 1-hour cache
  - Negative caching (404s: 1 hour, errors: 60 seconds)
  - Cache hit/miss logging for observability
- **Added public browsing support**
  - Recommendations API now public (no authentication required)
  - User authentication optional for browsing shows
  - Login/register available for future features (watchlist, favorites)
- **Bug Fixes**: 
  - Fixed Context class to inherit from BaseContext (resolved InvalidCustomContext error)
  - Replaced passlib with direct bcrypt usage (resolved initialization failures)
  - Fixed password hashing to handle bcrypt's 72-byte limit with proper truncation
  - Fixed Replit port limitation by adding Next.js proxy for GraphQL API (only port 5000 is publicly accessible)
  - Configured Next.js rewrites to route /api/graphql to backend on port 8000
  - Fixed poster images not displaying: Added Next.js Image component to render posterPath from fanart.tv
  - Fixed login detection flicker with synchronous token check
  - Removed dangerous SVG image support for security (XSS prevention)
  - Fixed Apollo Client deprecation warning (onError → useEffect)
  - **Fixed production deployment ECONNREFUSED errors**: Created startup orchestration script (start.sh) that ensures backend starts and is healthy before frontend starts, preventing race conditions

## User Preferences
- Use Trakt API for TV show data
- Mobile-first responsive design is critical
- SEO optimization for Google search visibility
- Modern, clean UI following the provided design patterns
- Color scheme: soft blues, coral accents, navy, and cream backgrounds
- Show details page layout: Info and Seasons sections should appear above Cast and Crew sections

## Future Enhancements
See `TODO.md` for a complete list of planned features and improvements, including:
- Security hardening (HTTP-only cookies, rate limiting, CORS)
- User watchlist and favorites
- Advanced filtering and search
- Performance optimizations and monitoring
- UI/UX improvements and accessibility
