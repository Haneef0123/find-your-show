from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from typing import AsyncGenerator
from sqlalchemy.orm import DeclarativeBase
from app.core.config import settings
import os
from urllib.parse import urlparse, parse_qs, urlencode, urlunparse

class Base(DeclarativeBase):
    pass

DATABASE_URL = settings.DATABASE_URL or os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set. Define it in your environment or .env file.")

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+asyncpg://", 1)
elif DATABASE_URL.startswith("postgresql://") and not DATABASE_URL.startswith("postgresql+asyncpg://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)

parsed = urlparse(DATABASE_URL)
query_params = parse_qs(parsed.query)
# Remove sslmode from query (we'll enforce via connect_args) but keep if other params exist
sslmode_present = 'sslmode' in query_params
query_params.pop('sslmode', None)
new_query = urlencode(query_params, doseq=True)
DATABASE_URL = urlunparse((
    parsed.scheme,
    parsed.netloc,
    parsed.path,
    parsed.params,
    new_query,
    parsed.fragment
))

connect_args = {"ssl": "require"} if sslmode_present else {}

engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    pool_pre_ping=True,
    pool_recycle=300,
    connect_args=connect_args,
)

async_session_maker = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)

async def get_session() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_maker() as session:
        yield session

# Note: Database tables are now managed via Alembic migrations
# Run: alembic upgrade head
# DO NOT use Base.metadata.create_all() in production
