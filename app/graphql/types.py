import strawberry
from typing import Optional, List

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
class CastMember:
    name: str
    character: str
    episode_count: int = strawberry.field(name="episodeCount")

@strawberry.type
class CrewMember:
    name: str
    job: str
    department: str
    episode_count: int = strawberry.field(name="episodeCount")

@strawberry.type
class Season:
    number: int
    title: Optional[str]
    episode_count: int = strawberry.field(name="episodeCount")
    aired_episodes: int = strawberry.field(name="airedEpisodes")
    overview: Optional[str]
    rating: float

@strawberry.type
class ShowDetails:
    id: strawberry.ID
    title: str
    year: Optional[int]
    overview: Optional[str]
    runtime: int
    network: Optional[str]
    status: Optional[str]
    rating: float
    votes: int
    genres: List[str]
    country: Optional[str]
    language: Optional[str]
    aired_episodes: int = strawberry.field(name="airedEpisodes")
    poster_path: Optional[str] = strawberry.field(name="posterPath")
    trailer: Optional[str]
    homepage: Optional[str]
    certification: Optional[str]
    cast: List[CastMember]
    crew: List[CrewMember]
    seasons: List[Season]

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
