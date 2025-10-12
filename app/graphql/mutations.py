import strawberry
from strawberry.types import Info
from sqlalchemy import select
from app.graphql.types import RegisterUserInput, LoginInput, AuthPayload, AuthError, AuthSuccess, User as UserType
from app.core.security import create_access_token, get_password_hash, verify_password
from app.models import User as UserModel
from app.core.context import Context

@strawberry.type
class Mutation:
    @strawberry.mutation(description="Registers a new user and returns an authentication token.")
    async def register_user(self, input: RegisterUserInput, info: Info[Context, None]) -> AuthPayload:
        db = info.context.db
        
        result = await db.execute(select(UserModel).where(UserModel.email == input.email))
        existing_user = result.scalar_one_or_none()
        
        if existing_user:
            return AuthError(message="Email already registered.")
        
        hashed_password = get_password_hash(input.password)
        new_user = UserModel(
            username=input.username,
            email=input.email,
            hashed_password=hashed_password
        )
        
        db.add(new_user)
        await db.commit()
        await db.refresh(new_user)
        
        token = create_access_token(data={"sub": new_user.email})
        user_obj = UserType(
            id=strawberry.ID(str(new_user.id)),
            username=new_user.username,
            email=new_user.email
        )
        
        return AuthSuccess(token=token, user=user_obj)
    
    @strawberry.mutation(description="Authenticates a user and returns an authentication token.")
    async def login(self, input: LoginInput, info: Info[Context, None]) -> AuthPayload:
        db = info.context.db
        
        result = await db.execute(select(UserModel).where(UserModel.email == input.email))
        user_in_db = result.scalar_one_or_none()
        
        if not user_in_db or not verify_password(input.password, user_in_db.hashed_password):
            return AuthError(message="Incorrect email or password.")
        
        token = create_access_token(data={"sub": user_in_db.email})
        user_obj = UserType(
            id=strawberry.ID(str(user_in_db.id)),
            username=user_in_db.username,
            email=user_in_db.email
        )
        
        return AuthSuccess(token=token, user=user_obj)
