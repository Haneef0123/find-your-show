#!/usr/bin/env python3
"""
Auto-fix migration script for Render deployment
This runs automatically during the build process
"""
import os
import sys
from sqlalchemy import create_engine, text
from urllib.parse import urlparse, urlunparse, parse_qs, urlencode

def get_sync_url():
    """Convert async database URL to sync for migrations."""
    url = os.getenv("DATABASE_URL")
    if not url:
        print("⚠️  DATABASE_URL not set, skipping migration fix")
        return None
    
    # Convert postgresql+asyncpg:// to postgresql://
    if "asyncpg" in url:
        url = url.replace("postgresql+asyncpg://", "postgresql://")
    
    return url

def fix_migrations():
    """Fix migration version mismatch."""
    url = get_sync_url()
    if not url:
        return
    
    try:
        print("🔧 Checking migration state...")
        engine = create_engine(url)
        
        with engine.connect() as conn:
            # Check if alembic_version table exists
            result = conn.execute(text("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_name = 'alembic_version'
                )
            """))
            table_exists = result.scalar()
            
            if not table_exists:
                print("✅ No migration issues - alembic_version table doesn't exist yet")
                return
            
            # Get current version
            result = conn.execute(text("SELECT version_num FROM alembic_version"))
            current_version = result.scalar()
            
            if current_version == '001_initial':
                print("✅ Migration state is correct")
                return
            
            if current_version:
                print(f"⚠️  Found incorrect version: {current_version}")
                print("🔧 Fixing migration state...")
                
                # Fix the version
                conn.execute(text("DELETE FROM alembic_version"))
                conn.execute(text("INSERT INTO alembic_version (version_num) VALUES ('001_initial')"))
                conn.commit()
                
                print("✅ Migration state fixed!")
            else:
                print("ℹ️  No version found, stamping with 001_initial")
                conn.execute(text("INSERT INTO alembic_version (version_num) VALUES ('001_initial')"))
                conn.commit()
                
    except Exception as e:
        print(f"⚠️  Migration fix failed: {e}")
        print("Continuing with deployment...")
        # Don't fail the build, just warn

if __name__ == "__main__":
    fix_migrations()
