import httpx
from typing import List, Dict, Any
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

async def get_shows_by_runtime(max_runtime: int) -> List[Dict[str, Any]]:
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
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
    except httpx.HTTPStatusError as e:
        logger.error(f"Trakt API error: {e.response.status_code} - {e.response.text}")
        raise Exception(f"Failed to fetch shows from Trakt API: {e.response.status_code}")
    except httpx.TimeoutException:
        logger.error("Trakt API request timed out")
        raise Exception("Trakt API request timed out. Please try again later.")
    except Exception as e:
        logger.error(f"Unexpected error fetching shows: {str(e)}")
        raise Exception("An error occurred while fetching shows. Please try again later.")
