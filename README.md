# 🎬 Time-Fit TV - Find Shows That Fit Your Schedule

A modern web application that recommends TV shows based on your available time. Built with FastAPI (GraphQL) backend and Next.js 14 frontend.

## ✨ Features

- **Time-Based Recommendations**: Find shows that fit your schedule (runtime filtering)
- **Genre Filtering**: Browse by your favorite genres
- **Detailed Show Information**: Cast, crew, seasons, ratings, and more
- **User Authentication**: JWT-based secure login/registration
- **Responsive Design**: Beautiful UI with Tailwind CSS and Framer Motion
- **External API Integration**: Powered by Trakt.tv and Fanart.tv

## 🏗️ Architecture

**Backend**:

- FastAPI + Strawberry GraphQL
- PostgreSQL (async via SQLAlchemy + asyncpg)
- JWT authentication with bcrypt
- External API aggregation (Trakt + Fanart)
- In-memory caching with TTL

**Frontend**:

- Next.js 14 (App Router)
- Apollo Client for GraphQL
- React Hook Form + Zod validation
- Tailwind CSS + Framer Motion animations

## 📋 Prerequisites

- Python 3.11+ (3.12 recommended)
- Node.js 18+
- PostgreSQL database
- API Keys:
  - [Trakt API](https://trakt.tv/oauth/applications) (Client ID + Secret)
  - [Fanart.tv API](https://fanart.tv/get-an-api-key/)

## 🚀 Quick Start (Local Development)

### 1. Clone Repository

```bash
git clone https://github.com/Haneef0123/find-your-show.git
cd find-your-show
```

### 2. Backend Setup

```bash
# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment template
cp .env.example .env

# Edit .env and add your API keys
# DATABASE_URL, TRAKT_CLIENT_ID, TRAKT_CLIENT_SECRET, FANART_API_KEY, JWT_SECRET_KEY

# Run database migrations
alembic upgrade head

# Start backend server
uvicorn main:app --reload --port 8000
```

Backend will be available at: `http://localhost:8000`  
GraphQL Playground: `http://localhost:8000/graphql`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Edit .env.local (default points to localhost:8000)

# Start development server
npm run dev
```

Frontend will be available at: `http://localhost:5000`

## 🌐 Production Deployment

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for complete deployment instructions including:

- Render.com backend deployment
- Netlify frontend deployment
- Neon PostgreSQL setup
- Custom domain configuration
- Environment variables reference

### Quick Deploy Summary

1. **Database**: Create Neon PostgreSQL → Get connection string
2. **Backend**: Deploy to Render using Docker → Set environment variables
3. **Frontend**: Deploy to Netlify → Point to backend URL
4. **CORS**: Update backend `ALLOWED_ORIGINS` with frontend URL

## 📁 Project Structure

```
├── main.py                 # FastAPI entrypoint
├── requirements.txt        # Python dependencies
├── Dockerfile             # Backend container
├── alembic/               # Database migrations
├── app/
│   ├── api/              # GraphQL router & schema
│   ├── core/             # Config, security, caching
│   ├── graphql/          # Queries, mutations, types
│   ├── services/         # External API integrations
│   ├── database.py       # SQLAlchemy setup
│   └── models.py         # Database models
└── frontend/
    ├── app/              # Next.js pages (App Router)
    ├── components/       # React components
    ├── lib/              # Apollo client, utilities
    └── public/           # Static assets
```

## 🔧 Configuration

### Backend Environment Variables

| Variable              | Description                           | Required |
| --------------------- | ------------------------------------- | -------- |
| `DATABASE_URL`        | PostgreSQL connection string          | ✅       |
| `TRAKT_CLIENT_ID`     | Trakt API client ID                   | ✅       |
| `TRAKT_CLIENT_SECRET` | Trakt API client secret               | ✅       |
| `FANART_API_KEY`      | Fanart.tv API key                     | ✅       |
| `JWT_SECRET_KEY`      | Secret for JWT signing (min 32 chars) | ✅       |
| `ALLOWED_ORIGINS`     | Comma-separated CORS origins          | ✅       |
| `APP_ENV`             | `development` or `production`         | ❌       |

### Frontend Environment Variables

| Variable               | Description     | Required |
| ---------------------- | --------------- | -------- |
| `NEXT_PUBLIC_API_BASE` | Backend API URL | ✅       |

## 🧪 API Examples

### GraphQL Queries

**Get Recommendations**:

```graphql
query {
  recommendations(timeAvailable: 30, genre: "comedy") {
    id
    name
    overview
    posterPath
    episodeRunTime
  }
}
```

**Get Show Details**:

```graphql
query {
  showDetails(showId: "1390") {
    title
    year
    runtime
    rating
    genres
    cast {
      name
      character
    }
  }
}
```

**Register User**:

```graphql
mutation {
  registerUser(
    input: {
      username: "johndoe"
      email: "john@example.com"
      password: "securepass123"
    }
  ) {
    ... on AuthSuccess {
      token
      user {
        id
        username
        email
      }
    }
    ... on AuthError {
      message
    }
  }
}
```

## 🛠️ Development Commands

### Backend

```bash
# Run migrations
alembic upgrade head

# Create new migration
alembic revision --autogenerate -m "description"

# Rollback migration
alembic downgrade -1

# Run tests (when added)
pytest

# Format code
black .
ruff check --fix .
```

### Frontend

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm run start

# Lint
npm run lint
```

## 🔐 Security Features

- JWT token authentication with bcrypt password hashing
- Environment-based CORS configuration
- SQL injection protection via SQLAlchemy ORM
- Secure password requirements (min 6 chars, can be extended)
- HTTPS enforcement in production (via hosting providers)

## 📊 Performance Optimizations

- Server-side caching for external API responses (10-60 min TTL)
- GraphQL query batching and optimization
- Next.js image optimization for posters
- Connection pooling for database
- Async I/O throughout backend

## 🐛 Troubleshooting

### Backend won't start

- Check `.env` file exists with all required variables
- Verify database connection: `psql $DATABASE_URL`
- Check Python version: `python --version` (need 3.11+)

### Frontend can't connect to backend

- Verify `NEXT_PUBLIC_API_BASE` in `.env.local`
- Check CORS error in browser console
- Ensure backend is running: `curl http://localhost:8000/health`

### Database migration errors

- Reset database: `alembic downgrade base && alembic upgrade head`
- Check `DATABASE_URL` format (must start with `postgresql://` or `postgresql+asyncpg://`)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Trakt.tv](https://trakt.tv) for TV show data
- [Fanart.tv](https://fanart.tv) for poster images
- [FastAPI](https://fastapi.tiangolo.com) framework
- [Next.js](https://nextjs.org) framework
- [Strawberry GraphQL](https://strawberry.rocks)

## 📧 Support

For issues and questions:

- GitHub Issues: [Create an issue](https://github.com/Haneef0123/find-your-show/issues)
- Deployment help: See [DEPLOYMENT.md](DEPLOYMENT.md)

---

**Built with ❤️ for TV enthusiasts who value their time**
