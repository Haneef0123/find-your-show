import httpx
from typing import Optional
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

async def get_tv_poster(tvdb_id: str) -> Optional[str]:
    """
    Fetch TV show poster from fanart.tv using TVDB ID
    Returns the highest quality poster URL or None if not found
    """
    if not tvdb_id:
        return None
        
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            url = f"https://webservice.fanart.tv/v3/tv/{tvdb_id}"
            headers = {
                "api-key": settings.FANART_API_KEY
            }
            
            response = await client.get(url, headers=headers)
            
            if response.status_code == 404:
                logger.debug(f"No fanart found for TVDB ID: {tvdb_id}")
                return None
                
            response.raise_for_status()
            data = response.json()
            
            if "tvposter" in data and len(data["tvposter"]) > 0:
                posters = sorted(data["tvposter"], key=lambda x: int(x.get("likes", 0)), reverse=True)
                return posters[0]["url"]
            
            if "tvthumb" in data and len(data["tvthumb"]) > 0:
                thumbs = sorted(data["tvthumb"], key=lambda x: int(x.get("likes", 0)), reverse=True)
                return thumbs[0]["url"]
                
            return None
            
    except httpx.HTTPStatusError as e:
        logger.error(f"Fanart.tv API error for TVDB ID {tvdb_id}: {e.response.status_code}")
        return None
    except httpx.TimeoutException:
        logger.error(f"Fanart.tv API timeout for TVDB ID {tvdb_id}")
        return None
    except Exception as e:
        logger.error(f"Unexpected error fetching fanart for TVDB ID {tvdb_id}: {str(e)}")
        return None
