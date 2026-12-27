from app.core.redis import redis_client

pool = redis_client.connection_pool

print("Retry config:", pool.connection_kwargs.get("retry"))
print("Connect timeout:", pool.connection_kwargs.get("socket_connect_timeout"))
print("Socket timeout:", pool.connection_kwargs.get("socket_timeout"))

retry = pool.connection_kwargs["retry"]

print("Retry object:", retry)
print("Retry attempts:", retry.get_retries())
print("Backoff strategy:", type(retry._backoff).__name__)