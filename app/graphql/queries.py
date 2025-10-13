import strawberry
from typing import List, Optional
from app.graphql.types import TVShow, User, ShowDetails, CastMember, CrewMember, Season
from app.services.trakt_service import get_shows_by_runtime, get_show_details, get_show_cast_crew, get_show_seasons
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
    
    @strawberry.field(description="Fetches detailed information about a specific TV show. Public endpoint - no authentication required.")
    async def show_details(self, show_id: str, info: Info = None) -> Optional[ShowDetails]:
        show_data = await get_show_details(show_id)
        if not show_data:
            return None
        
        people_data = await get_show_cast_crew(show_id) or {"cast": [], "crew": []}
        seasons_data = await get_show_seasons(show_id)
        
        cast = [
            CastMember(
                name=member["name"],
                character=member["character"],
                episode_count=member["episode_count"]
            )
            for member in people_data.get("cast", [])
        ]
        
        crew = [
            CrewMember(
                name=member["name"],
                job=member["job"],
                department=member["department"],
                episode_count=member["episode_count"]
            )
            for member in people_data.get("crew", [])
        ]
        
        seasons = [
            Season(
                number=season["number"],
                title=season.get("title"),
                episode_count=season["episode_count"],
                aired_episodes=season["aired_episodes"],
                overview=season.get("overview"),
                rating=season["rating"]
            )
            for season in seasons_data
        ]
        
        return ShowDetails(
            id=strawberry.ID(show_data["id"]),
            title=show_data["title"],
            year=show_data.get("year"),
            overview=show_data.get("overview"),
            runtime=show_data["runtime"],
            network=show_data.get("network"),
            status=show_data.get("status"),
            rating=show_data["rating"],
            votes=show_data["votes"],
            genres=show_data["genres"],
            country=show_data.get("country"),
            language=show_data.get("language"),
            aired_episodes=show_data["aired_episodes"],
            poster_path=show_data.get("poster_path"),
            trailer=show_data.get("trailer"),
            homepage=show_data.get("homepage"),
            certification=show_data.get("certification"),
            cast=cast,
            crew=crew,
            seasons=seasons
        )
