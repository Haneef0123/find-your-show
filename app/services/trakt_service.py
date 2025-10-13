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
    
    if is_hit and cached_result is not None:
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

async def get_show_details(show_id: str) -> Optional[Dict[str, Any]]:
    """Fetch detailed information about a specific show from Trakt API"""
    cache_key = f"trakt_show_details_{show_id}"
    is_hit, cached_result = await api_cache.get(cache_key)
    
    if is_hit:
        logger.info(f"Cache hit for show details: {show_id}")
        return cached_result
    
    logger.info(f"Cache miss for show details: {show_id}, fetching from API")
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            headers = {
                "Content-Type": "application/json",
                "trakt-api-version": "2",
                "trakt-api-key": settings.TRAKT_CLIENT_ID
            }
            
            response = await client.get(
                f"https://api.trakt.tv/shows/{show_id}?extended=full",
                headers=headers
            )
            response.raise_for_status()
            show_data = response.json()
            
            tvdb_id = show_data.get("ids", {}).get("tvdb")
            poster_url = None
            if tvdb_id:
                poster_url = await get_tv_poster(str(tvdb_id), client)
            
            show_details = {
                "id": str(show_data.get("ids", {}).get("trakt", "")),
                "title": show_data.get("title", ""),
                "year": show_data.get("year"),
                "overview": show_data.get("overview", ""),
                "runtime": show_data.get("runtime", 0),
                "network": show_data.get("network", ""),
                "status": show_data.get("status", ""),
                "rating": show_data.get("rating", 0),
                "votes": show_data.get("votes", 0),
                "genres": show_data.get("genres", []),
                "country": show_data.get("country", ""),
                "language": show_data.get("language", ""),
                "aired_episodes": show_data.get("aired_episodes", 0),
                "poster_path": poster_url,
                "trailer": show_data.get("trailer", ""),
                "homepage": show_data.get("homepage", ""),
                "certification": show_data.get("certification", "")
            }
            
            await api_cache.set(cache_key, show_details, ttl_seconds=3600)
            logger.info(f"Cached show details for {show_id} (1 hour TTL)")
            return show_details
            
    except httpx.HTTPStatusError as e:
        logger.error(f"Trakt API error for show {show_id}: {e.response.status_code}")
        return None
    except Exception as e:
        logger.error(f"Error fetching show details for {show_id}: {str(e)}")
        return None

async def get_show_cast_crew(show_id: str) -> Optional[Dict[str, Any]]:
    """Fetch cast and crew information for a show from Trakt API"""
    cache_key = f"trakt_show_people_{show_id}"
    is_hit, cached_result = await api_cache.get(cache_key)
    
    if is_hit:
        logger.info(f"Cache hit for show cast/crew: {show_id}")
        return cached_result
    
    logger.info(f"Cache miss for show cast/crew: {show_id}, fetching from API")
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            headers = {
                "Content-Type": "application/json",
                "trakt-api-version": "2",
                "trakt-api-key": settings.TRAKT_CLIENT_ID
            }
            
            response = await client.get(
                f"https://api.trakt.tv/shows/{show_id}/people",
                headers=headers
            )
            response.raise_for_status()
            people_data = response.json()
            
            cast = []
            for actor in (people_data.get("cast", [])[:10]):
                cast.append({
                    "name": actor.get("person", {}).get("name", ""),
                    "character": ", ".join(actor.get("characters", [])),
                    "episode_count": actor.get("episode_count", 0)
                })
            
            crew = []
            crew_data = people_data.get("crew", {})
            for department in ["directing", "writing", "production"]:
                for member in (crew_data.get(department, [])[:5]):
                    crew.append({
                        "name": member.get("person", {}).get("name", ""),
                        "job": ", ".join(member.get("jobs", [])),
                        "department": department.capitalize(),
                        "episode_count": member.get("episode_count", 0)
                    })
            
            result = {
                "cast": cast,
                "crew": crew
            }
            
            await api_cache.set(cache_key, result, ttl_seconds=3600)
            logger.info(f"Cached cast/crew for {show_id} (1 hour TTL)")
            return result
            
    except httpx.HTTPStatusError as e:
        logger.error(f"Trakt API error for cast/crew {show_id}: {e.response.status_code}")
        return {"cast": [], "crew": []}
    except Exception as e:
        logger.error(f"Error fetching cast/crew for {show_id}: {str(e)}")
        return {"cast": [], "crew": []}

async def get_show_seasons(show_id: str) -> List[Dict[str, Any]]:
    """Fetch seasons information for a show from Trakt API"""
    cache_key = f"trakt_show_seasons_{show_id}"
    is_hit, cached_result = await api_cache.get(cache_key)
    
    if is_hit and cached_result is not None:
        logger.info(f"Cache hit for show seasons: {show_id}")
        return cached_result
    
    logger.info(f"Cache miss for show seasons: {show_id}, fetching from API")
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            headers = {
                "Content-Type": "application/json",
                "trakt-api-version": "2",
                "trakt-api-key": settings.TRAKT_CLIENT_ID
            }
            
            response = await client.get(
                f"https://api.trakt.tv/shows/{show_id}/seasons?extended=full",
                headers=headers
            )
            response.raise_for_status()
            seasons_data = response.json()
            
            seasons = []
            for season in seasons_data:
                if season.get("number", 0) > 0:
                    seasons.append({
                        "number": season.get("number", 0),
                        "title": season.get("title", ""),
                        "episode_count": season.get("episode_count", 0),
                        "aired_episodes": season.get("aired_episodes", 0),
                        "overview": season.get("overview", ""),
                        "rating": season.get("rating", 0)
                    })
            
            await api_cache.set(cache_key, seasons, ttl_seconds=3600)
            logger.info(f"Cached seasons for {show_id} (1 hour TTL)")
            return seasons
            
    except httpx.HTTPStatusError as e:
        logger.error(f"Trakt API error for seasons {show_id}: {e.response.status_code}")
        return []
    except Exception as e:
        logger.error(f"Error fetching seasons for {show_id}: {str(e)}")
        return []
