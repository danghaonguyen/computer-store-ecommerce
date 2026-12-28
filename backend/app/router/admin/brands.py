from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.database.database import get_db
from app.model_database.products.brand import Brand
from app.model_database.products.product import Product
from app.schemas.brand import (
    BrandCreate, 
    BrandResponse, 
    BrandUpdate, 
    BrandStatusUpdate
    )
from app.core.security import require_role
from app.model_database.users.user import User
from app.core.redis import redis_client
from redis.exceptions import RedisError
import json


admin = APIRouter(prefix="/admin/brands", tags=["Brands Management"])

# CREATED BRAND
@admin.post("", response_model=BrandResponse, status_code=status.HTTP_201_CREATED)
async def create_brand(brand_data: BrandCreate, 
                       db: AsyncSession = Depends(get_db), 
                       current_user: User = Depends(require_role("ADMIN"))
                       ):

    query = select(Brand).where(Brand.name == brand_data.name)

    result = await db.execute(query)

    brand_name = result.scalar_one_or_none()

    if brand_name:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, 
                            detail="Brand name already exists")

    query = select(Brand).where(Brand.slug == brand_data.slug)

    result = await db.execute(query)
    brand_slug = result.scalar_one_or_none()

    if brand_slug:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, 
                            detail="Brand slug already exists")

    new_brand = Brand(**brand_data.model_dump())


    try:
        db.add(new_brand)
        await db.commit()
        await db.refresh(new_brand)

    except Exception:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                                    detail="Failed to create brand")

    try:
        delete_count = await redis_client.delete("admin:brands", "catalog:brands")

        if delete_count > 0:
            print("Brands cache deleted successfully!")

        else:
            print("No brands cache found to delete!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print(f"Brand created successfully, but cache invalidation failed!")
    
    return new_brand



# GET BRAND
@admin.get("", response_model=list[BrandResponse])
async def get_brand(db: AsyncSession = Depends(get_db), 
                    current_user: User = Depends(require_role("ADMIN"))
                    ):

    cache_key = "admin:brands"

    redis_available = True

    try:
        cache_brands = await redis_client.get(cache_key)

        if cache_brands:
            print("Cache Hit!")

            brands_data = json.loads(cache_brands)

            return [
                BrandResponse.model_validate(brand)
                for brand in brands_data
            ]

        print("Cache Miss!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Fallback to PostgreSQL")

        redis_available = False

    query = select(Brand)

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
            print("Brands cache saved!")

        except RedisError as e:
            print(f"Redis unavailable: {e}")
            print("Failed to save brands cache!")

    return brands_response


# GET BRAND ID
@admin.get("/{brand_id}", response_model=BrandResponse)
async def get_brand_id(brand_id: int, 
                       db: AsyncSession = Depends(get_db), 
                       current_user: User = Depends(require_role("ADMIN"))
                       ):

    cache_key = f"admin:brands:{brand_id}"

    redis_available = True

    try:
        cache_brand = await redis_client.get(cache_key)

        if cache_brand:
            print("Cache Hit!")

            return BrandResponse.model_validate_json(cache_brand)

        print("Cache Miss!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Fallback to PostgreSQL")

        redis_available = False

    query = select(Brand).where(Brand.id == brand_id)

    result = await db.execute(query)

    brand = result.scalar_one_or_none()

    if brand is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                            detail="ID Brand not found")

    brand_response = BrandResponse.model_validate(brand)

    if redis_available:
        try:
            brand_json = brand_response.model_dump_json()

            await redis_client.set(cache_key, brand_json, ex=300)

            print("Brand cache saved!")

        except RedisError as e:
            print(f"Redis unavailable: {e}")
            print("Failed to save brand cache!")

    return brand_response

# UPDATE BRAND 
@admin.patch("/{brand_id}", response_model=BrandResponse)
async def update_brand(brand_id: int, brand_data: BrandUpdate, 
                       db: AsyncSession = Depends(get_db), 
                       current_user: User = Depends(require_role("ADMIN"))
                       ):

    query = select(Brand).where(Brand.id == brand_id)

    result = await db.execute(query)

    brand = result.scalar_one_or_none()

    if brand is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                            detail="ID Brand not found")

    update_data = brand_data.model_dump(exclude_unset=True)

    if "name" in update_data:
        query = select(Brand).where(Brand.name == update_data["name"],
                                    Brand.id != brand_id)

        result = await db.execute(query)

        existing_brand = result.scalar_one_or_none()

        if existing_brand:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, 
                                detail="Brand name already exists")

    if "slug" in update_data:
        query = select(Brand).where(Brand.slug == update_data["slug"], 
                                    Brand.id != brand_id)

        result = await db.execute(query)

        existing_brand = result.scalar_one_or_none()

        if existing_brand:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, 
                                detail="Brand slug already exists")


    for key, value in update_data.items():
        setattr(brand, key, value)

    try:
        await db.commit()
        await db.refresh(brand)

    except Exception:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                                    detail="Failed to update info brand")

    query = select(Product.id).where(Product.brand_id == brand_id)

    result = await db.execute(query)

    product_ids = result.scalars().all()

    product_cache_keys = []

    for product_id in product_ids:
        product_cache_keys.append(f"admin:products:{product_id}")
        product_cache_keys.append(f"catalog:products:{product_id}")
    
    try:
        delete_count = await redis_client.delete(
            "admin:brands", 
            f"admin:brands:{brand_id}",
            "catalog:brands",
            f"catalog:brands:{brand_id}",
            *product_cache_keys
            )

        if delete_count > 0:
            print("Brand cache deleted successfully!")

        else:
            print("No brand cache found to delete!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Brand updated successfully, but cache invalidation failed!")

    return brand


# UPDATE BRAND STATUS
@admin.patch("/{brand_id}/status", response_model=BrandResponse)
async def update_brand_status(brand_id: int, brand_data: BrandStatusUpdate, 
                              db: AsyncSession = Depends(get_db), 
                              current_user: User = Depends(require_role("ADMIN"))
                              ):

    query = select(Brand).where(Brand.id == brand_id)

    result = await db.execute(query)

    brand = result.scalar_one_or_none()

    if brand is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                            detail="ID Brand not found")

    brand.is_active = brand_data.is_active

    try:
        await db.commit()
        await db.refresh(brand)

    except Exception:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                                    detail="Failed to update status brand")

    query = select(Product.id).where(Product.brand_id == brand_id)
        
    result = await db.execute(query)
        
    product_ids = result.scalars().all()
        
    product_cache_keys = []
        
    for product_id in product_ids:
        product_cache_keys.append(f"admin:products:{product_id}")
        product_cache_keys.append(f"catalog:products:{product_id}")

    try:
        delete_count = await redis_client.delete(
            "admin:brands", 
            f"admin:brands:{brand_id}",
            "catalog:brands",
            f"catalog:brands:{brand_id}",
            *product_cache_keys
        )

        if delete_count > 0:
            print("Brand cache deleted successfully!")

        else:
            print("No brand cache found to delete!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Brand updated successfully, but cache invalidation failed!")

    return brand

# DELETE BRAND
@admin.delete("/{brand_id}")
async def delete_brand(brand_id: int, 
                       db: AsyncSession = Depends(get_db), 
                       current_user: User = Depends(require_role("ADMIN"))
                       ):

    query = select(Brand).where(Brand.id == brand_id)

    result = await db.execute(query)

    brand = result.scalar_one_or_none()

    if brand is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                            detail="ID Brand not found")

    try:
        await db.delete(brand)
        await db.commit()

    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                            detail="Cannot delete brand because related data exists")

    except Exception:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                            detail="Failed to delete brand")

    try:
        delete_count = await redis_client.delete(
            "admin:brands", 
            f"admin:brands:{brand_id}",
            "catalog:brands",
            f"catalog:brands:{brand_id}",
            )

        if delete_count > 0:
            print("Brand cache deleted successfully!")

        else:
            print("No brand cache found to delete!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Brand deleted successfully, but cache invalidation failed!")

    return {"message" : "Brand deleted successfully"}
