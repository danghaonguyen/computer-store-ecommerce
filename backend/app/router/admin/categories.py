from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.database.database import get_db
from app.model_database.products.category import Category
from app.model_database.users.user import User
from app.model_database.products.product import Product
from app.schemas.category import (
     CategoryCreate, 
     CategoryResponse, 
     CategoryUpdate, 
     CategoryStatusUpdate
     )
from app.core.security import require_role
from app.core.redis import redis_client
from redis.exceptions import RedisError
import json

admin = APIRouter(prefix="/admin/categories", tags=["Categories Management"])

# CREATE CATEGORY
@admin.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(category_data: CategoryCreate, 
                          db: AsyncSession = Depends(get_db), 
                          current_user: User = Depends(require_role("ADMIN"))
                          ):

    query = select(Category).where(Category.slug == category_data.slug)

    result = await db.execute(query)

    category = result.scalar_one_or_none()

    if category:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, 
                            detail="Category slug already exists")


    if category_data.parent_id is not None:
        query = select(Category).where(Category.id == category_data.parent_id)

        result = await db.execute(query)

        parent_category = result.scalar_one_or_none()

        if parent_category is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                                detail="Parent category not found")

        
    new_category = Category(**category_data.model_dump())

    try:
        db.add(new_category)
        await db.commit()
        await db.refresh(new_category)

    except Exception:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                                    detail="Failed to create category")

    try:
        deleted_count = await redis_client.delete("admin:categories", "catalog:categories")

        if deleted_count > 0:
            print("Categories cache deleted successfully!")
        else:
            print("No categories cache found to delete!")

    except RedisError as e:
        print(f"Redis unavalidate: {e}")
        print("Category created successfully, but cache invalidation failed!")

    return new_category


# GET CATEGORIES
@admin.get("", response_model=list[CategoryResponse])
async def get_categories(db: AsyncSession = Depends(get_db), 
                         current_user: User = Depends(require_role("ADMIN"))
                         ):

    cache_key = "admin:categories"

    redis_available = True

    try:
        cache_categories = await redis_client.get(cache_key)

        if cache_categories:
            print("Cache Hit!")

            categories_data = json.loads(cache_categories)

            return [
                CategoryResponse.model_validate(category)
                for category in categories_data
            ]

        print("Cache Miss!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Fallback to PostgreSQL")

        redis_available = False

    query = select(Category)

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


# GET CATEGORY ID
@admin.get("/{category_id}", response_model=CategoryResponse)
async def get_category(category_id: int, db: AsyncSession = Depends(get_db), 
                       current_user: User = Depends(require_role("ADMIN"))
                       ):

    cache_key = f"admin:categories:{category_id}"

    redis_available = True

    try:
        cache_category = await redis_client.get(cache_key)

        if cache_category:
            print("Cache Hit!")
            return CategoryResponse.model_validate_json(cache_category)

        print("Cache Miss!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Fallback to PostgreSQL")

        redis_available = False
        
    query = select(Category).where(Category.id == category_id)

    result = await db.execute(query)

    category = result.scalar_one_or_none()

    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                            detail="ID Category not found")

    category_response = CategoryResponse.model_validate(category)

    if redis_available:
        try:
            category_json = category_response.model_dump_json()

            await redis_client.set(cache_key, category_json, ex=300)

            print("Category cache saved!")

        except RedisError as e:
            print(f"Redis unvailable: {e}")
            print("Fallback to save category cache!")

    return category_response


# UPDATE CATEGORY ID
@admin.patch("/{category_id}", response_model=CategoryResponse)
async def update_category(category_id: int, category_data: CategoryUpdate, 
                          db: AsyncSession = Depends(get_db), 
                          current_user: User = Depends(require_role("ADMIN"))):

    query = select(Category).where(Category.id == category_id)

    result = await db.execute(query)

    category = result.scalar_one_or_none()

    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                            detail="ID Category not found")

    update_data = category_data.model_dump(exclude_unset=True)

    if "slug" in update_data:
            query = select(Category).where(Category.slug == update_data["slug"], 
                                           Category.id != category_id)
    
            result = await db.execute(query)
    
            existing_category = result.scalar_one_or_none()
    
            if existing_category:
                raise HTTPException(status_code=status.HTTP_409_CONFLICT, 
                                    detail="Category slug already exists")

    if "parent_id" in update_data and update_data["parent_id"] is not None:

        if update_data["parent_id"] == category_id:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, 
                                    detail="Category cannot be its own parent")
        
        query = select(Category).where(Category.id == update_data["parent_id"])

        result = await db.execute(query)

        parent_category = result.scalar_one_or_none()

        if parent_category is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                                detail="Parent category not found") 

    for key, value in update_data.items():
        setattr(category, key, value)

    try:
        await db.commit()
        await db.refresh(category)

    except Exception:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                                    detail="Failed to update info category")

    query = select(Product.id).where(Product.category_id == category_id)

    result = await db.execute(query)

    product_ids = result.scalars().all()

    product_cache_keys = []

    for product_id in product_ids:
        product_cache_keys.append(f"admin:products:{product_id}")
        product_cache_keys.append(f"catalog:products:{product_id}")


    try:
        deleted_count = await redis_client.delete(
            "admin:categories",
            f"admin:categories:{category_id}",
            "catalog:categories",
            f"catalog:categories:{category_id}",
            *product_cache_keys
        )

        if deleted_count > 0:
            print("Category cache deleted successfully!")
        else:
            print("No category cache found to delete!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Category updated successfully, but cache invalidation failed!")

    return category


# UPDATE CATEGORY STATUS
@admin.patch("/{category_id}/status")
async def update_category_status(category_id: int, category_data: CategoryStatusUpdate, 
                                 db: AsyncSession = Depends(get_db),
                                 current_user: User = Depends(require_role("ADMIN"))
                                 ):

    query = select(Category).where(Category.id == category_id)

    result = await db.execute(query)
     
    category = result.scalar_one_or_none()

    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                            detail="ID Category not found")

    category.is_active = category_data.is_active

    try:
        await db.commit()
        await db.refresh(category)

    except Exception:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                                    detail="Failed to update status category")

    query = select(Product.id).where(Product.category_id == category_id)

    result = await db.execute(query)

    product_ids = result.scalars().all()

    product_cache_keys = []

    for product_id in product_ids:
        product_cache_keys.append(f"admin:products:{product_id}")
        product_cache_keys.append(f"catalog:products:{product_id}")

    try:
        deleted_count = await redis_client.delete(
            "admin:categories",
            f"admin:categories:{category_id}",
            "catalog:categories",
            f"catalog:categories:{category_id}",
            *product_cache_keys
        )

        if deleted_count > 0:
            print("Category cache deleted successfully!")
        else:
            print("No category cache found to delete!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Category updated successfully, but cache invalidation failed!")

    return category


# DELETE CATEGORY
@admin.delete("/{category_id}")
async def delete_category(category_id: int, db: AsyncSession = Depends(get_db), 
                          current_user: User = Depends(require_role("ADMIN"))
                          ):

    query = select(Category).where(Category.id == category_id)

    result = await db.execute(query)

    category = result.scalar_one_or_none()

    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                              detail="ID Category not found")

    query = select(Category.id).where(Category.parent_id == category_id)

    result = await db.execute(query)

    children_ids = result.scalars().all()

    try:
        await db.delete(category)
        await db.commit()

    except IntegrityError:
            await db.rollback()
            raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                                detail="Cannot delete category because related data exists")

    except Exception:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                                    detail="Failed to delete category")

    try:
        category_cache_keys = []

        for children_id in children_ids:
            category_cache_keys.append(f"admin:categories:{children_id}")
            category_cache_keys.append(f"catalog:categories:{children_id}"
                                   )
        deleted_count = await redis_client.delete(
            "admin:categories",
            f"admin:categories:{category_id}",
            "catalog:categories",
            f"catalog:categories:{category_id}",
            *category_cache_keys
        )

        if deleted_count > 0:
            print("Category cache deleted successfully!")
        else:
            print("No category cache found to delete!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Category deleted successfully, but cache invalidation failed!")
    
    return {"message" : "Category deleted successfully"}

