from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.api.router import graphql_app
from app.database import init_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(
    title="Time-Fit TV API",
    description="A GraphQL API for personalized, time-based TV show recommendations.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(graphql_app, prefix="/graphql")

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
