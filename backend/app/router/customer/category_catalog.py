
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.database import get_db
from app.model_database.products.category import Category
from app.schemas.category import CategoryResponse
from app.core.redis import redis_client
from redis.exceptions import RedisError
import json


customer = APIRouter(
    prefix="/catalog/categories",
    tags=["Customer - Categories"]
)


# GET ACTIVE CATEGORIES
@customer.get("", response_model=list[CategoryResponse])
async def get_categories(
    db: AsyncSession = Depends(get_db)
):

    cache_key = "catalog:categories"

    redis_available = True

    try:
        cache_categories = await redis_client.get(cache_key)

        if cache_categories:
            print("Cache Hit!")

            categories_data = json.loads(cache_categories)

            return [
                CategoryResponse.model_validate(categories)
                for categories in categories_data
            ]
        
        print("Cache Miss!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Fallback to PostgreSQL")

        redis_available = False

    query = (
        select(Category)
        .where(Category.is_active.is_(True))
        .order_by(Category.name.asc())
    )

    result = await db.execute(query)

    categories = result.scalars().all()

    categories_response = [
        CategoryResponse.model_validate(category)
        for category in categories
    ]

    if redis_available:
        try:
            categories_json = json.dumps(
                [
                    category.model_dump(mode="json")
                    for category in categories_response
                ]
            )

            await redis_client.set(cache_key, categories_json, ex=300)
            print("Category cache saved!")

        except RedisError as e:
            print(f"Redis unavailable: {e}")
            print("Fallback to save category cache!")

    return categories_response
