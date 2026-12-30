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

# CHECK IDEMPOTENCY_KEY
RELEASE_IDEMPOTENCY_KEY_SCRIPT ="""
local value = redis.call('GET', KEYS[1])

if not value then
    return 0
end

local data = cjson.decode(value)

if data['token'] == ARGV[1] then
    return redis.call('DEL', KEYS[1])
end

return 0
 """

# UPDATE COMPLETED 
UPDATE_IDEMPOTENCY_KEY_SCRIPT = """
local value = redis.call('GET', KEYS[1])

if not value then
    return 0
end

local data = cjson.decode(value)

if data['token'] == ARGV[1] then
    return redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3])
end

return 0
"""