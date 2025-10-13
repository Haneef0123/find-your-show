# Time-Fit TV - Product Documentation

## Overview

Time-Fit TV is a modern TV show discovery and recommendation platform that helps users find shows they can actually finish watching. The app provides personalized recommendations based on user preferences and viewing time availability.

## Core Features

### 1. User Authentication

- Secure registration and login system
- JWT-based authentication
- Password hashing with bcrypt
- Session management with localStorage

### 2. Time-Based Recommendations

- Browse popular TV shows from Trakt.tv
- Genre filtering (Action, Comedy, Drama, Thriller, Sci-Fi, Fantasy, Horror, Mystery, Animation)
- Show metadata including ratings, year, network
- High-quality poster images from Fanart.tv

### 3. Show Details Page

- Comprehensive show information
- Cast and crew details
- Season and episode breakdown
- Official network and status
- Genre tags and ratings

### 4. User Interface

- Responsive design with Tailwind CSS
- Loading skeletons for better UX
- Smooth animations with Framer Motion
- Modern card-based layouts
- Genre filter buttons with active states

## Technology Stack

### Backend

- **Framework**: FastAPI 0.115.0 (Python)
- **GraphQL**: Strawberry GraphQL 0.243.0
- **Database**: PostgreSQL with SQLAlchemy 2.0.36 (async)
- **Authentication**: PyJWT 2.9.0 + bcrypt
- **Migrations**: Alembic 1.13.3
- **External APIs**:
  - Trakt.tv (TV show metadata)
  - Fanart.tv (poster images)

### Frontend

- **Framework**: Next.js 14.0.4 with App Router
- **GraphQL Client**: Apollo Client 3.8.8
- **Language**: TypeScript 5.3.3
- **Styling**: Tailwind CSS 3.4.0
- **Forms**: React Hook Form 7.49.2 + Zod 3.22.4
- **Animations**: Framer Motion 10.16.16

### Infrastructure

- **Backend Hosting**: Render.com (Docker)
- **Frontend Hosting**: Netlify
- **Database**: Neon PostgreSQL (serverless)
- **Containerization**: Docker (multi-stage builds)

## Architecture

### Design Patterns

1. **Modular Monolith**: Clear separation between API, GraphQL, Core, and Services
2. **BFF/Aggregator Pattern**: Backend aggregates data from Trakt + Fanart APIs
3. **Cache-Aside**: In-memory TTL caching for API responses
4. **Repository Pattern**: Implied through service layer abstraction
5. **JWT Authentication**: Stateless token-based auth

### Data Flow

1. User interacts with Next.js frontend
2. Apollo Client sends GraphQL queries to FastAPI backend
3. Backend validates JWT token
4. Strawberry resolvers orchestrate data retrieval
5. Services fetch from Trakt/Fanart APIs (with caching)
6. SQLAlchemy manages user data in PostgreSQL
7. Responses flow back through GraphQL to frontend

### Key Components

#### Backend (`/app`)

- **`main.py`**: FastAPI application entrypoint with CORS and logging
- **`database.py`**: Async SQLAlchemy session management
- **`models.py`**: User model with SQLAlchemy ORM
- **`api/`**: REST endpoints (health check, recommendations)
- **`graphql/`**: Strawberry types, queries, and mutations
- **`core/`**: Configuration, security, caching, context management
- **`services/`**: External API integrations (Trakt, Fanart)

#### Frontend (`/frontend`)

- **`app/page.tsx`**: Home page with show recommendations
- **`app/show/[id]/page.tsx`**: Show details page
- **`app/login/`**: Login page
- **`app/register/`**: Registration page
- **`lib/apollo-client.ts`**: GraphQL client configuration
- **`lib/graphql/`**: GraphQL queries and mutations
- **`components/`**: Reusable React components

## Design System

### Color Palette

- **Primary Blue**: `#5B8DBE` - Primary actions, links
- **Coral**: `#F4A89E` - Accents, hover states
- **Navy**: `#1E3A5F` - Text, headers
- **Cream**: `#F5F1E8` - Backgrounds, cards

### Typography

- **Headers**: Inter font family, bold weights
- **Body**: Inter font family, regular weights
- **Accents**: Italic and semibold variations

### Component Design

- Card-based layouts with rounded corners
- Subtle shadows and hover effects
- Consistent spacing (Tailwind's spacing scale)
- Responsive breakpoints (mobile-first)

## Environment Variables

### Backend (`/.env`)

```bash
# Database
DATABASE_URL=postgresql+asyncpg://user:pass@host/db

# External APIs
TRAKT_CLIENT_ID=your_trakt_client_id
TRAKT_CLIENT_SECRET=your_trakt_client_secret
FANART_API_KEY=your_fanart_api_key

# Security
JWT_SECRET_KEY=your-super-secret-jwt-key-change-this
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=43200

# CORS
ALLOWED_ORIGINS=https://your-frontend.netlify.app

# App
APP_ENV=production
```

### Frontend (`/frontend/.env.local`)

```bash
NEXT_PUBLIC_API_BASE=https://your-backend.onrender.com
```

## API Endpoints

### GraphQL (Port 8000)

- **Endpoint**: `/graphql`
- **Playground**: `/graphql` (GET request)

**Queries**:

- `shows(genre: String)` - Get popular shows with optional genre filter
- `show(id: ID!)` - Get detailed show information
- `me` - Get current user info (requires auth)

**Mutations**:

- `register(username: String!, email: String!, password: String!)` - Create account
- `login(email: String!, password: String!)` - Authenticate user

### REST API (Port 8000)

- **Health Check**: `GET /health` - Service status
- **Recommendations**: `GET /api/recommendations` - Get personalized shows
- **Specific Recommendation**: `GET /api/recommendations/{id}` - Get show by ID

## Development Workflows

### Local Development

```bash
# Backend
cd /Users/haneefshaikh/Documents/AI/DocuDigest
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --reload --port 8000

# Frontend
cd frontend
npm install
npm run dev
```

### Database Migrations

```bash
# Create new migration
alembic revision -m "description"

# Run migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1
```

### Docker Build

```bash
# Build image
docker build -t timefit-tv .

# Run container
docker run -p 8000:8000 --env-file .env timefit-tv
```

## Recent Changes

### October 13, 2024

- ✅ Added loading skeletons for show cards
- ✅ Implemented show details page with cast/crew/seasons
- ✅ Added genre filtering buttons to home page
- ✅ Improved responsive design for mobile

### October 12, 2024

- ✅ Switched from TMDB to Trakt.tv API for show metadata
- ✅ Integrated Fanart.tv for high-quality poster images
- ✅ Updated GraphQL schema to support new data structure
- ✅ Improved error handling in API services

### Migration from Replit (Latest)

- ✅ Removed Replit-specific files (.replit, replit.nix, start.sh)
- ✅ Created Dockerfile for containerized deployment
- ✅ Configured Alembic for database migrations
- ✅ Added structured JSON logging for production
- ✅ Hardened CORS configuration with environment variables
- ✅ Created comprehensive deployment documentation
- ✅ Set up Render + Netlify + Neon deployment pipeline

## Future Roadmap

### Phase 1: Personalization

- [ ] User watch history tracking
- [ ] Personalized recommendations based on viewing patterns
- [ ] Favorite shows and watchlist
- [ ] User preferences (genres, runtime limits)

### Phase 2: Social Features

- [ ] Share shows with friends
- [ ] User reviews and ratings
- [ ] Follow other users
- [ ] Activity feed

### Phase 3: Advanced Discovery

- [ ] AI-powered recommendations
- [ ] Similar shows suggestions
- [ ] Mood-based filtering
- [ ] Time budget calculator

### Phase 4: Mobile

- [ ] React Native mobile app
- [ ] Push notifications for new episodes
- [ ] Offline viewing data
- [ ] Mobile-optimized UI

## Troubleshooting

### Common Issues

**Backend won't start**

- Check DATABASE_URL is correctly formatted
- Verify Trakt and Fanart API keys are valid
- Ensure all dependencies are installed
- Run `alembic upgrade head` before starting

**Frontend GraphQL errors**

- Verify NEXT_PUBLIC_API_BASE points to backend
- Check backend is running and accessible
- Inspect browser console for CORS errors
- Verify JWT token is being sent in headers

**Database migration errors**

- Check DATABASE_URL connection
- Ensure PostgreSQL is running
- Try `alembic downgrade -1` then `alembic upgrade head`
- Check migration file syntax

## Support & Resources

- **Trakt API Docs**: https://trakt.docs.apiary.io/
- **Fanart.tv API Docs**: https://fanart.tv/api-docs/
- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **Next.js Docs**: https://nextjs.org/docs
- **Strawberry GraphQL**: https://strawberry.rocks/docs

## License

Proprietary - All rights reserved

---

**Last Updated**: December 2024  
**Version**: 1.0.0  
**Status**: Production Ready
