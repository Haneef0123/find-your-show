import strawberry
from typing import Optional

@strawberry.type
class User:
    id: strawberry.ID
    username: str
    email: str

@strawberry.type
class TVShow:
    id: strawberry.ID
    name: str
    overview: Optional[str]
    poster_path: Optional[str] = strawberry.field(name="posterPath")
    episode_run_time: int = strawberry.field(name="episodeRunTime")

@strawberry.type
class AuthSuccess:
    token: str
    user: User

@strawberry.type
class AuthError:
    message: str

AuthPayload = strawberry.union("AuthPayload", (AuthSuccess, AuthError))

@strawberry.input
class RegisterUserInput:
    username: str
    email: str
    password: str

@strawberry.input
class LoginInput:
    email: str
    password: str
