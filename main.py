from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.router import graphql_app
from app.api.oauth import router as oauth_router
from app.core.config import settings
from app.core.logging import setup_logging

# Initialize logging
setup_logging(settings.APP_ENV)

app = FastAPI(
    title="Time-Fit TV API",
    description="A GraphQL API for personalized, time-based TV show recommendations.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(graphql_app, prefix="/graphql")
app.include_router(oauth_router)

@app.get("/")
async def read_root():
    return {"message": "Welcome to the Time-Fit TV API. Please visit /graphql to use the service."}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "Time-Fit TV API",
        "version": "0.1.0"
    }
