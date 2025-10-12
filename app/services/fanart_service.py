import httpx
from typing import Optional
import logging
from app.core.config import settings
from app.core.cache import api_cache

logger = logging.getLogger(__name__)

async def get_tv_poster(tvdb_id: str, client: httpx.AsyncClient) -> Optional[str]:
    """
    Fetch TV show poster from fanart.tv using TVDB ID
    Returns the highest quality poster URL or None if not found
    """
    if not tvdb_id or tvdb_id == "None":
        return None
    
    cache_key = f"fanart_poster_{tvdb_id}"
    is_hit, cached_poster = await api_cache.get(cache_key)
    
    if is_hit:
        logger.debug(f"Cache hit for fanart poster TVDB ID: {tvdb_id}")
        return cached_poster
    
    logger.debug(f"Cache miss for fanart poster TVDB ID: {tvdb_id}, fetching from API")
    
    try:
        url = f"https://webservice.fanart.tv/v3/tv/{tvdb_id}"
        headers = {
            "api-key": settings.FANART_API_KEY
        }
        
        response = await client.get(url, headers=headers)
        
        if response.status_code == 404:
            logger.debug(f"No fanart found for TVDB ID: {tvdb_id}")
            await api_cache.set(cache_key, None, ttl_seconds=3600)
            return None
            
        response.raise_for_status()
        data = response.json()
        
        poster_url = None
        
        if "tvposter" in data and len(data["tvposter"]) > 0:
            posters = sorted(data["tvposter"], key=lambda x: int(x.get("likes", 0)), reverse=True)
            poster_url = posters[0]["url"]
        elif "tvthumb" in data and len(data["tvthumb"]) > 0:
            thumbs = sorted(data["tvthumb"], key=lambda x: int(x.get("likes", 0)), reverse=True)
            poster_url = thumbs[0]["url"]
        
        await api_cache.set(cache_key, poster_url, ttl_seconds=3600)
        logger.debug(f"Cached fanart poster for TVDB ID {tvdb_id} (1 hour TTL)")
        return poster_url
            
    except httpx.HTTPStatusError as e:
        logger.error(f"Fanart.tv API error for TVDB ID {tvdb_id}: {e.response.status_code}")
        await api_cache.set(cache_key, None, ttl_seconds=60)
        return None
    except httpx.TimeoutException:
        logger.error(f"Fanart.tv API timeout for TVDB ID {tvdb_id}")
        await api_cache.set(cache_key, None, ttl_seconds=60)
        return None
    except Exception as e:
        logger.error(f"Unexpected error fetching fanart for TVDB ID {tvdb_id}: {str(e)}")
        await api_cache.set(cache_key, None, ttl_seconds=60)
        return None
