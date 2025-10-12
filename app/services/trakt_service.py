import httpx
from typing import List, Dict, Any
from app.core.config import settings

async def get_shows_by_runtime(max_runtime: int) -> List[Dict[str, Any]]:
    async with httpx.AsyncClient() as client:
        headers = {
            "Content-Type": "application/json",
            "trakt-api-version": "2",
            "trakt-api-key": settings.TRAKT_CLIENT_ID
        }
        
        url = "https://api.trakt.tv/shows/trending"
        params = {
            "extended": "full",
            "limit": 20
        }
        
        response = await client.get(url, headers=headers, params=params)
        response.raise_for_status()
        data = response.json()
        
        shows = []
        for item in data:
            show = item.get("show", {})
            runtime = show.get("runtime", 0)
            
            if runtime > 0 and runtime <= max_runtime:
                shows.append({
                    "id": str(show.get("ids", {}).get("trakt", "")),
                    "name": show.get("title", ""),
                    "overview": show.get("overview", ""),
                    "poster_path": f"https://via.placeholder.com/300x450?text={show.get('title', 'Show')}",
                    "episode_run_time": runtime
                })
        
        return shows[:10]
