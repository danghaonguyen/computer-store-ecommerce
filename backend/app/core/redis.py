import redis.asyncio as redis
from redis.asyncio.retry import Retry
from redis.backoff import NoBackoff

redis_client = redis.Redis(
    host="localhost",
    port=6379,
    decode_responses=True,
    socket_connect_timeout=0.2,
    socket_timeout=0.2,
    retry=Retry(NoBackoff(), 0)
)