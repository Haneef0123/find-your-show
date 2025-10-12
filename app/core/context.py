from typing import Optional
from fastapi import Request
from strawberry.fastapi import BaseContext
from app.core.security import decode_access_token
from app.db import users_db

class Context(BaseContext):
    def __init__(self, current_user: Optional[dict] = None):
        super().__init__()
        self.current_user = current_user

async def get_context(request: Request) -> Context:
    auth_header = request.headers.get("Authorization", "")
    
    if auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        payload = decode_access_token(token)
        
        if payload and "sub" in payload:
            email = payload["sub"]
            user = users_db.get(email)
            if user:
                return Context(current_user=user)
    
    return Context(current_user=None)
