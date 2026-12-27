
import asyncio
import redis.asyncio as redis

from app.core.redis import redis_client


# STRING: SET, GET, DEL, INCR, DECR, INCRBY, DECRBY, MSET, MGET
# HASH: HSET, HGET, HGETALL, HDEL, HEXISTS, HLEN
# LIST: LPUSH, RPUSH, LPOP, RPOP, LRANGE, LLEN, LINDEX, LTRIM
# SORTED SET: ZADD, ZRANGE, ZREVRANGE, ZREM, ZSCORE, ZCARD, ZCOUNT
# SET: SADD, SMEMBERS, SISMEMBER, SREM, SCARD
# EXPIRE, TTL, TYPE, EXISTS


async def main():

    try:
        print(await redis_client.ping())
        print("Redis connected successfully!")

    except redis.RedisError as e:
        print(f"Redis connection failed: {e}")
        return

    try:

        # STRING ==============================

        # SET: Lưu dữ liệu vào Redis
        await redis_client.set("username", "kaho")

        # GET: Lấy dữ liệu từ Redis
        username = await redis_client.get("username")

        print("Username:", username)

        # DEL: Xóa dữ liệu trong Redis
        await redis_client.delete("username")

        # Kiểm tra lại sau khi xóa
        username = await redis_client.get("username")

        print("Username after delete:", username)


        # EXPIRE AND TIME TO LIVE ===========================

        # Lưu OTP với thời hạn 60 giây
        await redis_client.set("otp:user:2", "654321", ex=5)

        print("OTP:", await redis_client.get("otp:user:2"))
        print("TTL:", await redis_client.ttl("otp:user:2"))

        await asyncio.sleep(6)

        print("OTP after 6 seconds:", await redis_client.get("otp:user:2"))


        # HASH ==================

        # Thêm thông tin sản phẩm
        await redis_client.hset(
            "product:102",
            mapping={
                "name": "Laptop Dell",
                "price": 20000000,
                "brand": "Dell"
            }
        )

        print("Product created!")

        product = await redis_client.hgetall("product:102")

        print(product)

        await redis_client.hset("product:102", "price", 22000000)

        product = await redis_client.hget("product:102", "price")

        print(f"Price product after update: {product}")


        # LIST ===========================

        await redis_client.rpush(
            "recent_products:2",
            201,
            202,
            203
        )

        await redis_client.lpush("recent_products:2", 200)

        my_list = await redis_client.lrange("recent_products:2", 0, -1)

        print("List: ", my_list)

        await redis_client.lpop("recent_products:2")

        my_list = await redis_client.lrange("recent_products:2", 0, -1)

        print("List after update: ", my_list)

        await redis_client.delete("recent_products:2")

        print("Delete successfully")


        # SET =================================

        await redis_client.sadd("favorite_products:2", 201, 202, 203)

        await redis_client.sadd("favorite_products:2", 201)

        exists = await redis_client.sismember("favorite_products:2", 202)

        print(exists)

        await redis_client.srem("favorite_products:2", 202)

        my_list = await redis_client.smembers("favorite_products:2")

        print("List: ", my_list)


        # SORTED SET ============================

        await redis_client.zadd(
            "popular_products:2",
            {
                "201": 400,
                "202": 900,
                "203": 600
            }
        )

        my_list_desc = await redis_client.zrevrange(
            "popular_products:2",
            0,
            -1,
            withscores=True
        )

        print("My list current: ", my_list_desc)

        await redis_client.zadd(
            "popular_products:2",
            {
                "201": 1200
            }
        )

        my_list_desc = await redis_client.zrevrange(
            "popular_products:2",
            0,
            -1,
            withscores=True
        )

        print("My list after update: ", my_list_desc)

    finally:
        await redis_client.aclose()


asyncio.run(main())
