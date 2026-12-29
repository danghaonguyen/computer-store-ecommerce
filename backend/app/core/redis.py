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

# LOGIN RATE LIMIT SCRIPT
login_script = redis_client.register_script("""
local attempts = redis.call("INCR", KEYS[1])


if attempts == 1 then 
    redis.call("EXPIRE", KEYS[1], 60)
end

return attempts
""")