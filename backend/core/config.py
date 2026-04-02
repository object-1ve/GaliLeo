import os
from dotenv import load_dotenv
from openai import OpenAI
import redis

load_dotenv()

# OpenAI 配置
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "YOUR_API_KEY_HERE")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1")
OPENAI_MODEL_NAME = os.getenv("OPENAI_MODEL_NAME", "gpt-3.5-turbo")
OPENAI_REASONING_EFFORT = os.getenv("OPENAI_REASONING_EFFORT")

# 自动修复常见的 URL 配置错误
if OPENAI_BASE_URL.endswith("/chat/completions"):
    OPENAI_BASE_URL = OPENAI_BASE_URL.replace("/chat/completions", "")

# 初始化 OpenAI 客户端
client = OpenAI(
    api_key=OPENAI_API_KEY,
    base_url=OPENAI_BASE_URL
)

# Redis 配置
REDIS_URL = os.getenv("REDIS_URL")
REDIS_EXPIRE_SECONDS = int(os.getenv("REDIS_EXPIRE_SECONDS", 86400))

# 初始化 Redis 客户端
redis_client = None
if REDIS_URL:
    try:
        redis_client = redis.from_url(REDIS_URL, decode_responses=True)
        redis_client.ping()
        print(f"Connected to Redis at {REDIS_URL}")
    except Exception as e:
        print(f"Redis connection failed: {e}. Falling back to file cache.")
        redis_client = None

# 缓存目录
CACHE_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "cache")
if not os.path.exists(CACHE_DIR):
    os.makedirs(CACHE_DIR)
