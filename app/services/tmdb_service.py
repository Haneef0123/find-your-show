import httpx
from typing import List, Dict, Any
from app.core.config import settings

async def get_shows_by_runtime(max_runtime: int) -> List[Dict[str, Any]]:
    async with httpx.AsyncClient() as client:
        url = "https://api.themoviedb.org/3/discover/tv"
        params = {
            "api_key": settings.TMDB_API_KEY,
            "with_runtime.lte": max_runtime,
            "sort_by": "popularity.desc",
            "language": "en-US"
        }
        
        response = await client.get(url, params=params)
        response.raise_for_status()
        data = response.json()
        
        shows = []
        for show in data.get("results", []):
            episode_runtime = show.get("episode_run_time", [])
            runtime = episode_runtime[0] if episode_runtime else 0
            
            shows.append({
                "id": str(show["id"]),
                "name": show.get("name", ""),
                "overview": show.get("overview", ""),
                "poster_path": show.get("poster_path", ""),
                "episode_run_time": runtime
            })
        
        return shows
