from app.core.redis import redis_client

# Giả lập dữ liệu lấy từ PostgreSQL
product_db = {
    101:{
        "id": 101,
        "name": "Laptop ASUS",
        "price": 15000000
    }
}

def get_product(product_id: int):
    cache_key = f"product:{product_id}"

    # 1. Kiểm tra Redis
    cached_product = redis_client.hgetall(cache_key)

    if cached_product:
        print("Cache Hit!")
        return cached_product

    # 2. Cache Miss -> giả lập truy vấn PostgreSQL
    print("Cache Miss! Querying PostgreSQL...")

    product = product_db[product_id]

    # 3. Lưu vào Redis với TTL 60 giây
    redis_client.hset(cache_key, mapping=product)
    redis_client.expire(cache_key, 60)

    return product


def update_product(product_id: int):

    product_db[product_id]["name"] = "Laptop Dell"
    product_db[product_id]["price"] = 22000000

    print("Product updated in PostgreSQL!")

    redis_client.delete(f"product:{product_id}")

    print("Product cache invalidated!")


# Lần 1
product = get_product(101)
print("Product:", product)

# Lần 2
product = get_product(101)
print("Product:", product)

# Lần 3 
update_product(101)

product = get_product(101)
print("Product: ", product)

