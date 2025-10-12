import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    TMDB_API_KEY: str = os.getenv("TMDB_API_KEY", "")
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "")
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRATION_MINUTES: int = 1440
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
