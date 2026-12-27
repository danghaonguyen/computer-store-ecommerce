from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database.database import get_db
from app.model_database.products.product import Product
from app.model_database.products.product_variant import ProductVariant
from app.schemas.product_catalog import ProductCatalogDetailResponse
from app.schemas.product import (
    ProductResponse,
    ProductCatalogListResponse,
)
import json
from app.core.redis import redis_client
from redis.exceptions import RedisError
import time


customer = APIRouter(prefix="/catalog/products", tags=["Product Catalog"])


# GET ALL ACTIVE PRODUCT
@customer.get("", response_model=list[ProductCatalogListResponse])
async def get_catalog_products(db: AsyncSession = Depends(get_db)):

    cache_key = f"catalog:products"

    redis_available = True

    start_time = time.perf_counter()

    try:
        cached_products = await redis_client.get(cache_key)

        if cached_products:
            print("Cache Hit!")
            return [
                ProductCatalogListResponse.model_validate(product)
                for product in json.loads(cached_products)
            ]

        print("Cache Miss! Querying PostgreSQL...")

    except RedisError as e:
        
        elasped = time.perf_counter() - start_time
        print(f"Redis failed after: {elasped:.3f}s")
        
        print(f"Redis unavailable: {e}")
        print("Fallback to PostgreSQL")

        redis_available = False

    query = (
        select(Product)
        .options(
            selectinload(Product.images)
        )
        .where(Product.is_active == True)
    )

    result = await db.execute(query)

    products = result.scalars().all()

    product_response = [
        ProductCatalogListResponse.model_validate(product)
        for product in products
    ]

    product_json = json.dumps(
        [
            product.model_dump(mode="json")
            for product in product_response
        ]
    )
    if redis_available:
        try:
            await redis_client.set(cache_key, product_json, ex=300)
            print("Products cached successfully!")

        except RedisError as e:
            print(f"Cannot save products to Redis: {e}")
            print("Returning data from PostgreSQL")

    return product_response


# GET PRODUCT
@customer.get("/{product_id}", response_model=ProductCatalogDetailResponse)
async def get_catalog_product_detail(
    product_id: int,
    db: AsyncSession = Depends(get_db)
):

    cache_key = f"catalog:product:{product_id}"

    redis_available = True

    start_time = time.perf_counter()

    try:
        cached_product = await redis_client.get(cache_key)

        if cached_product:
            print("Cache Hit!")
            return json.loads(cached_product)

        print("Cache Miss! Querying PostgreSQL...")

    except RedisError as e:

        elasped = time.perf_counter() - start_time
        print(f"Redis failed after: {elasped:.3f}s")
        
        print(f"Redus unavailable: {e}")
        print("Fallback to PostgreSQL")

        redis_available = False


    query = select(Product).options(

        selectinload(Product.category),
        selectinload(Product.brand),

        selectinload(Product.variants.and_(
            ProductVariant.is_active == True
        )),

        selectinload(Product.images),
        selectinload(Product.attributes)

    ).where(

        Product.id == product_id,
        Product.is_active == True
    )

    result = await db.execute(query)

    product = result.scalar_one_or_none()

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    # ORM -> PYDANTIC -> JSON
    product_response = ProductCatalogDetailResponse.model_validate(product)

    product_json = product_response.model_dump_json()

    if redis_available:
        try:
            await redis_client.set(cache_key, product_json, ex=300)
            print("Products cached successfully!")
        
        except RedisError as e:
            print(f"Cannot save products to Redis: {e}")
            print("Returning data from PostgreSQL")

    return product_response