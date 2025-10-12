from typing import Optional
from fastapi import Request
from strawberry.fastapi import BaseContext
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.security import decode_access_token
from app.database import async_session_maker
from app.models import User

class Context(BaseContext):
    def __init__(self, current_user: Optional[User] = None, db: Optional[AsyncSession] = None):
        super().__init__()
        self.current_user = current_user
        self.db = db
    
    async def close(self):
        if self.db:
            await self.db.close()

async def get_context(request: Request) -> Context:
    async with async_session_maker() as db:
        auth_header = request.headers.get("Authorization", "")
        current_user = None
        
        if auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            payload = decode_access_token(token)
            
            if payload and "sub" in payload:
                email = payload["sub"]
                result = await db.execute(select(User).where(User.email == email))
                current_user = result.scalar_one_or_none()
        
        context = Context(current_user=current_user, db=db)
        try:
            yield context
        finally:
            await context.close()
