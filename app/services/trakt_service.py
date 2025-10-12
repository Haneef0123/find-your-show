import httpx
import asyncio
from typing import List, Dict, Any, Optional
import logging
from app.core.config import settings
from app.services.fanart_service import get_tv_poster
from app.core.cache import api_cache

logger = logging.getLogger(__name__)

async def get_shows_by_runtime(max_runtime: int, genre: Optional[str] = None) -> List[Dict[str, Any]]:
    cache_key = f"trakt_shows_{max_runtime}_{genre or 'all'}"
    is_hit, cached_result = await api_cache.get(cache_key)
    
    if is_hit:
        logger.info(f"Cache hit for Trakt shows with runtime <= {max_runtime}, genre: {genre or 'all'}")
        return cached_result
    
    logger.info(f"Cache miss for Trakt shows with runtime <= {max_runtime}, genre: {genre or 'all'}, fetching from API")
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            headers = {
                "Content-Type": "application/json",
                "trakt-api-version": "2",
                "trakt-api-key": settings.TRAKT_CLIENT_ID
            }
            
            url = "https://api.trakt.tv/shows/popular"
            params = {
                "extended": "full",
                "limit": 50
            }
            
            if genre:
                params["genres"] = genre
            
            response = await client.get(url, headers=headers, params=params)
            response.raise_for_status()
            data = response.json()
            
            candidate_shows = []
            for item in data:
                # Popular endpoint returns shows directly, trending wraps them
                show = item if isinstance(item, dict) and 'title' in item else item.get("show", {})
                runtime = show.get("runtime", 0)
                
                if runtime > 0 and runtime <= max_runtime:
                    tvdb_id = show.get("ids", {}).get("tvdb")
                    candidate_shows.append({
                        "id": str(show.get("ids", {}).get("trakt", "")),
                        "name": show.get("title", ""),
                        "overview": show.get("overview", ""),
                        "tvdb_id": str(tvdb_id) if tvdb_id else None,
                        "episode_run_time": runtime
                    })
            
            candidate_shows = candidate_shows[:10]
            
            poster_tasks = [
                get_tv_poster(show["tvdb_id"], client) if show["tvdb_id"] else asyncio.sleep(0, result=None)
                for show in candidate_shows
            ]
            poster_urls = await asyncio.gather(*poster_tasks, return_exceptions=True)
            
            shows = []
            for show, poster_url in zip(candidate_shows, poster_urls):
                if isinstance(poster_url, Exception):
                    logger.error(f"Error fetching poster for {show['name']}: {poster_url}")
                    poster_url = None
                
                # Use None for missing posters - frontend will show emoji fallback
                shows.append({
                    "id": show["id"],
                    "name": show["name"],
                    "overview": show["overview"],
                    "poster_path": poster_url,
                    "episode_run_time": show["episode_run_time"]
                })
            
            await api_cache.set(cache_key, shows, ttl_seconds=600)
            logger.info(f"Cached Trakt shows for runtime <= {max_runtime}, genre: {genre or 'all'} (10 min TTL)")
            return shows
    except httpx.HTTPStatusError as e:
        logger.error(f"Trakt API error: {e.response.status_code} - {e.response.text}")
        raise Exception(f"Failed to fetch shows from Trakt API: {e.response.status_code}")
    except httpx.TimeoutException:
        logger.error("Trakt API request timed out")
        raise Exception("Trakt API request timed out. Please try again later.")
    except Exception as e:
        logger.error(f"Unexpected error fetching shows: {str(e)}")
        raise Exception("An error occurred while fetching shows. Please try again later.")
