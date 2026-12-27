
import asyncio
from app.core.redis import redis_client

# Giả lập dữ liệu PostgreSQL
product_db = {
    101: {
        "id": 101,
        "name": "Laptop ASUS",
        "price": 15000000
    }
}


async def get_product(product_id: int):

    cache_key = f"product:{product_id}"

    # 1. Kiểm tra Redis
    cached_product = await redis_client.hgetall(cache_key)

    if cached_product:
        print("Cache Hit!")
        return cached_product

    # 2. Cache Miss -> giả lập PostgreSQL
    print("Cache Miss! Querying PostgreSQL...")

    product = product_db[product_id]

    # 3. Lưu vào Redis với TTL 60 giây
    await redis_client.hset(cache_key, mapping=product)
    await redis_client.expire(cache_key, 60)

    return product


async def update_product(product_id: int):

    product_db[product_id]["name"] = "Laptop Dell"
    product_db[product_id]["price"] = 22000000

    print("Product updated in PostgreSQL!")

    await redis_client.delete(f"product:{product_id}")

    print("Product cache invalidated!")


async def main():

    # Lần 1
    product = await get_product(101)
    print("Product:", product)

    # Lần 2
    product = await get_product(101)
    print("Product:", product)

    # Lần 3
    await update_product(101)

    product = await get_product(101)
    print("Product:", product)

    await redis_client.aclose()


asyncio.run(main())
