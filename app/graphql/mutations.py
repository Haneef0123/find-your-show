import strawberry
from app.graphql.types import RegisterUserInput, LoginInput, AuthPayload, AuthError, AuthSuccess, User
from app.core.security import create_access_token, get_password_hash, verify_password
from app.db import users_db

@strawberry.type
class Mutation:
    @strawberry.mutation(description="Registers a new user and returns an authentication token.")
    async def register_user(self, input: RegisterUserInput) -> AuthPayload:
        if input.email in users_db:
            return AuthError(message="Email already registered.")
        
        hashed_password = get_password_hash(input.password)
        new_user = {
            "id": str(len(users_db) + 1),
            "username": input.username,
            "email": input.email,
            "hashed_password": hashed_password
        }
        users_db[input.email] = new_user
        
        token = create_access_token(data={"sub": new_user["email"]})
        user_obj = User(
            id=strawberry.ID(new_user["id"]),
            username=new_user["username"],
            email=new_user["email"]
        )
        
        return AuthSuccess(token=token, user=user_obj)
    
    @strawberry.mutation(description="Authenticates a user and returns an authentication token.")
    async def login(self, input: LoginInput) -> AuthPayload:
        user_in_db = users_db.get(input.email)
        if not user_in_db or not verify_password(input.password, user_in_db["hashed_password"]):
            return AuthError(message="Incorrect email or password.")
        
        token = create_access_token(data={"sub": user_in_db["email"]})
        user_obj = User(
            id=strawberry.ID(user_in_db["id"]),
            username=user_in_db["username"],
            email=user_in_db["email"]
        )
        
        return AuthSuccess(token=token, user=user_obj)
