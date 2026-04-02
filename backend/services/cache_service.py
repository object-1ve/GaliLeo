import os
import json
import hashlib
from typing import Any, Optional
from core.config import redis_client, CACHE_DIR, REDIS_EXPIRE_SECONDS

def get_hash(content: str | bytes) -> str:
    """
    计算内容哈希值
    """
    if isinstance(content, str):
        content = content.encode("utf-8")
    return hashlib.md5(content).hexdigest()

def get_cache(key: str) -> Optional[Any]:
    """
    获取缓存数据，优先从 Redis 获取，否则从本地文件获取
    """
    if redis_client:
        try:
            cached_val = redis_client.get(key)
            if cached_val:
                return json.loads(cached_val)
        except Exception as e:
            print(f"Redis get cache error: {e}")

    cache_file = os.path.join(CACHE_DIR, f"{key}.json")
    if os.path.exists(cache_file):
        try:
            with open(cache_file, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"Read file cache error: {e}")
    return None

def set_cache(key: str, value: Any) -> bool:
    """
    设置缓存数据，同时存入 Redis 和本地文件
    """
    redis_success = False
    if redis_client:
        try:
            redis_client.setex(
                key,
                REDIS_EXPIRE_SECONDS,
                json.dumps(value, ensure_ascii=False)
            )
            redis_success = True
        except Exception as e:
            print(f"Redis set cache error: {e}")

    cache_file = os.path.join(CACHE_DIR, f"{key}.json")
    try:
        with open(cache_file, "w", encoding="utf-8") as f:
            json.dump(value, f, ensure_ascii=False, indent=2)
        return True
    except Exception as e:
        print(f"Write file cache error: {e}")
        return redis_success

def delete_cache(key: str) -> bool:
    """
    删除缓存
    """
    redis_deleted = False
    if redis_client:
        try:
            redis_client.delete(key)
            redis_deleted = True
        except Exception as e:
            print(f"Redis delete error: {e}")

    file_deleted = False
    cache_file = os.path.join(CACHE_DIR, f"{key}.json")
    if os.path.exists(cache_file):
        try:
            os.remove(cache_file)
            file_deleted = True
        except Exception as e:
            print(f"Delete file cache error: {e}")
    
    return redis_deleted or file_deleted
