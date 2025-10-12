import strawberry
from typing import List, Optional
from app.graphql.types import TVShow, User
from app.services.trakt_service import get_shows_by_runtime
from strawberry.types import Info

@strawberry.type
class Query:
    @strawberry.field(description="Fetches TV shows with episode runtimes less than or equal to the specified time. Optionally filter by genre. Public endpoint - no authentication required.")
    async def recommendations(self, time_available: int, genre: Optional[str] = None, info: Info = None) -> List[TVShow]:
        # Public endpoint - authentication not required for browsing shows
        shows_data = await get_shows_by_runtime(time_available, genre)
        
        return [
            TVShow(
                id=strawberry.ID(show["id"]),
                name=show["name"],
                overview=show["overview"],
                poster_path=show["poster_path"],
                episode_run_time=show["episode_run_time"]
            )
            for show in shows_data
        ]
    
    @strawberry.field(description="Fetches the profile of the currently authenticated user.")
    def me(self, info: Info) -> User:
        current_user = getattr(info.context, "current_user", None)
        if not current_user:
            raise Exception("Authentication required.")
        
        return User(
            id=strawberry.ID(str(current_user.id)),
            username=current_user.username,
            email=current_user.email
        )
