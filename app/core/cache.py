from typing import Any, Optional, Dict, Tuple
from datetime import datetime, timedelta
import asyncio

class _CacheMiss:
    pass

CACHE_MISS = _CacheMiss()

class SimpleCache:
    def __init__(self, max_size: int = 1000):
        self._cache: Dict[str, Tuple[Any, datetime]] = {}
        self._lock = asyncio.Lock()
        self._max_size = max_size
    
    async def get(self, key: str) -> Tuple[bool, Optional[Any]]:
        async with self._lock:
            if key in self._cache:
                value, expiry = self._cache[key]
                if datetime.now() < expiry:
                    return (True, value)
                else:
                    del self._cache[key]
            return (False, None)
    
    async def set(self, key: str, value: Any, ttl_seconds: int = 300):
        async with self._lock:
            if len(self._cache) >= self._max_size:
                oldest_key = min(self._cache.items(), key=lambda x: x[1][1])[0]
                del self._cache[oldest_key]
            
            expiry = datetime.now() + timedelta(seconds=ttl_seconds)
            self._cache[key] = (value, expiry)
    
    async def clear(self):
        async with self._lock:
            self._cache.clear()

api_cache = SimpleCache(max_size=1000)
