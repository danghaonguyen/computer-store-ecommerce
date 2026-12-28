
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.database import get_db
from app.model_database.products.brand import Brand
from app.schemas.brand import BrandResponse

from app.core.redis import redis_client
from redis.exceptions import RedisError
import json


customer = APIRouter(
    prefix="/catalog/brands",
    tags=["Customer - Brands"]
)


# GET ACTIVE BRANDS
@customer.get("", response_model=list[BrandResponse])
async def get_brands(
    db: AsyncSession = Depends(get_db)
):

    cache_key = "catalog:brands"

    redis_available = True

    try:
        cache_brands = await redis_client.get(cache_key)

        if cache_brands:
            print("Cache Hit!")

            brands_data = json.loads(cache_brands)

            return [
                BrandResponse.model_validate(brands)
                for brands in brands_data
            ]

        print("Cache Miss!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Fallback to PostgreSQL")

        redis_available = False

    query = (
        select(Brand)
        .where(Brand.is_active.is_(True))
        .order_by(Brand.name.asc())
    )

    result = await db.execute(query)

    brands = result.scalars().all()

    brands_response = [
        BrandResponse.model_validate(brand)
        for brand in brands
    ]

    if redis_available:
        try:
            brands_json = json.dumps(
                [
                    brand.model_dump(mode="json")
                    for brand in brands_response
                ]
            )

            await redis_client.set(cache_key, brands_json, ex=300)
            print("Brand cache saved!")

        except RedisError as e:
            print(f"Redis unavailable: {e}")
            print("Failed to save brand cache!")


    return brands_response
