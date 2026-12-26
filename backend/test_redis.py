from app.core.redis import redis_client
import redis
import time

# STRING: SET, GET, DEL, INCR, DECR, INCRBY, DECRBY, MSET, MGET
# HASH: HSET, HGET, HGETALL, HDEL, HEXISTS, HLEN
# LIST: LPUSH, RPUSH, LPOP, RPOP, LRANGE, LLEN, LINDEX, LTRIM
# SORTED SET: ZADD, ZRANGE, ZREVGANE, ZREM, ZSCORE, ZCARD, ZCOUNT
# SET: SADD, SMEMBERS, SISMEMBER, SREM, SCARD
# EXPIRE, TTL, TYPE, EXISTS

try:
    print(redis_client.ping())
    print("Redis connected successfully!")

except redis.RedisError as e:
    print(f"Redis connection failed: {e}")

# STRING ==============================
# SET: Lưu dữ liệu vào Redis
redis_client.set("username", "kaho")

# GET: Lấy dữ liệu từ Redis
username = redis_client.get("username")

print("Username:", username)

# DEL: Xoá dữ liệu vào Redis
redis_client.delete("username")

# Kiểm tra lại sau khi xoá
username = redis_client.get("username")

print("Username after delete:", username)


# EXPIRE AND TIME TO LIVE ===========================
# Lưu OTP với thời hạn 60 giây
redis_client.set("otp:user:2", "654321", ex=5)

print("OTP:", redis_client.get("otp:user:2"))
print("TTL:", redis_client.ttl("otp:user:2"))

time.sleep(6)

print("OTP after 6 seconds:", redis_client.get("otp:user:2"))


# HASH ==================
# Thêm thông tin sản phẩm
redis_client.hset("product:102",
                  mapping={
                      "name": "Laptop Dell",
                      "price": 20000000,
                      "brand": "Dell"
                  })

print("Product created!")

product = redis_client.hgetall("product:102")

print(product)

redis_client.hset("product:102", "price", 22000000)

product = redis_client.hget("product:102", "price")

print(f"Price product after update: {product}")

# LIST ===========================
redis_client.rpush("recent_products:2",
                   201,
                   202,
                   203)

redis_client.lpush("recent_products:2", 200)

my_list = redis_client.lrange("recent_products:2", 0, -1)

print("List: ", my_list)

redis_client.lpop("recent_products:2")

my_list = redis_client.lrange("recent_products:2", 0, -1)

print("List after update: ", my_list)

redis_client.delete("recent_products:2")
print("Delete successfully")

# SET =================================
redis_client.sadd("favorite_products:2", 201, 202, 203)

redis_client.sadd("favorite_products:2", 201)

exists = redis_client.sismember("favorite_products:2", 202)

print(exists)

redis_client.srem("favorite_products:2", 202)

my_list = redis_client.smembers("favorite_products:2")

print("List: ", my_list)

# SORTED SET ============================
redis_client.zadd("popular_products:2",
                  {
                      "201": 400,
                      "202": 900,
                      "203": 600 
                  })

my_list_desc = redis_client.zrevrange("popular_products:2", 0, -1, withscores=True)

print("My list current: ", my_list_desc)

redis_client.zadd("popular_products:2",
                  {
                      "201": 1200
                  })

my_list_desc = redis_client.zrevrange("popular_products:2", 0, -1, withscores=True)

print("My list after update: ", my_list_desc)