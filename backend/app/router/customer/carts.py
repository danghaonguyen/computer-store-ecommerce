
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy import update, func

from app.database.database import get_db
from app.core.security import require_role
from app.model_database.users.user import User
from app.model_database.carts.cart import Cart
from app.model_database.carts.cart_item import CartItem
from app.model_database.products.product import Product
from app.model_database.products.product_variant import ProductVariant

from app.schemas.cart import (
    CartResponse,
    CartItemCreate,
    CartItemUpdate,
    CartItemResponse
)

from app.core.redis import redis_client
from redis.exceptions import RedisError
import json


customer = APIRouter(prefix="/cart", tags=["Carts - Customer"])


# GET ALL CART
@customer.get("", response_model=CartResponse)
async def get_cart(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER"))
):

    cache_key = f"cart:{current_user.id}"

    redis_available = True

    try:
        cache_cart = await redis_client.hgetall(cache_key)

        if cache_cart and "meta" in cache_cart:
            print("Cache Hit!")

            cart_data = json.loads(cache_cart["meta"])

            cart_data["items"] = []

            for field, value in cache_cart.items():

                if field.startswith("variant:"):

                    cart_item = json.loads(value)

                    cart_data["items"].append(cart_item)

            return CartResponse.model_validate(cart_data)

        print("Cache Miss!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Fallback to PostgreSQL")

        redis_available = False

    query = select(Cart).options(

        selectinload(Cart.items)
        .selectinload(CartItem.product_variant)
        .selectinload(ProductVariant.product)
        .selectinload(Product.images)

    ).where(Cart.user_id == current_user.id)

    result = await db.execute(query)

    cart = result.scalar_one_or_none()

    if cart is None:
        cart = Cart(user_id=current_user.id)

        try:
            db.add(cart)
            await db.commit()

            result = await db.execute(query)
            cart = result.scalar_one()

        except Exception:
            await db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to get cart"
            )

    cart_response = CartResponse.model_validate(cart)

    if redis_available:
        try:
            cart_data = cart_response.model_dump(mode="json")

            cart_meta = {
                "id": cart_data["id"],
                "user_id": cart_data["user_id"],
                "created_at": cart_data["created_at"],
                "updated_at": cart_data["updated_at"]
            }

            cart_items = cart_data["items"]

            cache_data = {
                "meta" : json.dumps(cart_meta)
            }

            for item in cart_items:

                field = f"variant:{item['product_variant_id']}"

                cache_data[field] = json.dumps(item)

            async with redis_client.pipeline(transaction=True) as pipe:

                pipe.delete(cache_key)
                pipe.hset(cache_key, mapping=cache_data)
                pipe.expire(cache_key, 300)

                await pipe.execute()

            print("Cart Hash cache saved!")

        except RedisError as e:
            print(f"Redis unavailable: {e}")
            print("Failed to save cart cache")

    return cart_response


# ADD CART ITEM IN CART
@customer.post("/items", response_model=CartResponse, status_code=status.HTTP_201_CREATED)
async def add_cart_item(
    item_data: CartItemCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER"))
):

    cache_key = f"cart:{current_user.id}"

    query = select(ProductVariant).options(

        selectinload(ProductVariant.product)

    ).where(ProductVariant.id == item_data.product_variant_id)

    result = await db.execute(query)

    variant = result.scalar_one_or_none()

    if variant is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product variant not found"
        )

    if not variant.is_active or not variant.product.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product variant is not available"
        )

    query = select(Cart).where(
        Cart.user_id == current_user.id
    )

    result = await db.execute(query)

    cart = result.scalar_one_or_none()

    if cart is None:
        cart = Cart(user_id=current_user.id)

        db.add(cart)

        await db.flush()

    query = select(CartItem).where(
        CartItem.cart_id == cart.id,
        CartItem.product_variant_id == variant.id
    )

    result = await db.execute(query)

    cart_item = result.scalar_one_or_none()

    if cart_item is not None:
        cart_item.quantity += item_data.quantity

    else:
        cart_item = CartItem(
            cart_id=cart.id,
            product_variant_id=variant.id,
            quantity=item_data.quantity
        )

    try:
        db.add(cart_item)

        await db.execute(
            update(Cart)
            .where(Cart.id == cart.id)
            .values(updated_at=func.now()))
        
        await db.commit()

        query = select(Cart).options(

            selectinload(Cart.items)
            .selectinload(CartItem.product_variant)
            .selectinload(ProductVariant.product)
            .selectinload(Product.images)

        ).where(Cart.id == cart.id)

        result = await db.execute(query)

        cart = result.scalar_one()

    except Exception:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create cart item"
        )

    try:
        cart_response = CartResponse.model_validate(cart)

        cart_data = cart_response.model_dump(mode="json")

        cart_meta = {
            "id": cart_data["id"],
            "user_id": cart_data["user_id"],
            "created_at": cart_data["created_at"],
            "updated_at": cart_data["updated_at"]
        }

        cache_exists = await redis_client.exists(cache_key)
        meta_exists = await redis_client.hexists(cache_key, "meta")

        if cache_exists and meta_exists:
            async with redis_client.pipeline(transaction=True) as pipe:

                pipe.hset(cache_key, "meta", json.dumps(cart_meta))

                for item in cart_data["items"]:

                    if item["product_variant_id"] == item_data.product_variant_id:

                        field = f"variant:{item['product_variant_id']}"

                        pipe.hset(cache_key, field, json.dumps(item))

                        break

                pipe.expire(cache_key, 300)

                await pipe.execute()
        else:

            cache_data = {
                "meta" : json.dumps(cart_meta)
            }

            for item in cart_data["items"]:

                field = f"variant:{item['product_variant_id']}"

                cache_data[field] = json.dumps(item)

            async with redis_client.pipeline(transaction=True) as pipe:

                pipe.delete(cache_key)

                pipe.hset(cache_key, mapping=cache_data)

                pipe.expire(cache_key, 300)

                await pipe.execute()

        print("Cart Hash cache updated!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Cart Item add successfully, but cache update failed!")

    return cart


# UPDATE QUANTITY CART ITEM
@customer.patch("/items/{item_id}", response_model=CartItemResponse)
async def update_cart_item(
    item_id: int,
    item_data: CartItemUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER"))
):

    cache_key = f"cart:{current_user.id}"

    query = select(CartItem).options(

        selectinload(CartItem.product_variant)
        .selectinload(ProductVariant.product)
        .selectinload(Product.images)

    ).join(Cart).where(
        CartItem.id == item_id,
        Cart.user_id == current_user.id
    )

    result = await db.execute(query)

    cart_item = result.scalar_one_or_none()

    if cart_item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found"
        )

    cart_item.quantity = item_data.quantity

    try:
        await db.execute(
            update(Cart)
            .where(Cart.id == cart_item.cart_id)
            .values(updated_at=func.now()))

        await db.commit()

        # Reload relationships after commit
        query = select(CartItem).options(

            selectinload(CartItem.product_variant)
            .selectinload(ProductVariant.product)
            .selectinload(Product.images)

        ).join(Cart).where(
            CartItem.id == item_id,
            Cart.user_id == current_user.id
        )

        result = await db.execute(query)

        cart_item = result.scalar_one()

        # Querying collect cart_id
        query = select(Cart).options(

            selectinload(Cart.items)
            .selectinload(CartItem.product_variant)
            .selectinload(ProductVariant.product)
            .selectinload(Product.images)

        ).where(Cart.id == cart_item.cart_id)

        result = await db.execute(query)

        cart = result.scalar_one()

    except Exception:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update quantity cart items"
        )

    try:
        cache_exists = await redis_client.exists(cache_key)
        meta_exists = await redis_client.hexists(cache_key, "meta")

        if cache_exists and meta_exists:

            cart_item_response = CartItemResponse.model_validate(cart_item)

            cart_item_data = cart_item_response.model_dump(mode="json")

            cart_response = CartResponse.model_validate(cart)

            cart_data = cart_response.model_dump(mode="json")

            # Create cart meta new in Redis
            cart_meta = {
                "id": cart_data["id"],
                "user_id": cart_data["user_id"],
                "created_at": cart_data["created_at"],
                "updated_at": cart_data["updated_at"]
            }

            field = f"variant:{cart_item.product_variant_id}"

            async with redis_client.pipeline(transaction=True) as pipe:

                pipe.hset(cache_key, "meta", json.dumps(cart_meta))

                pipe.hset(cache_key, field, json.dumps(cart_item_data))

                pipe.expire(cache_key, 300)

                await pipe.execute()
          
            print("Cart Item Hash cache updated!")

        else:
            print("No valid Cart cache found, skip cache update!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Update quantity successfully, but cache update failed!")

    return cart_item


# DELETE CART ITEM
@customer.delete("/items/{item_id}", status_code=status.HTTP_200_OK)
async def delete_cart_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER"))):


    cache_key = f"cart:{current_user.id}"

    query = select(CartItem).join(Cart).where(
        CartItem.id == item_id,
        Cart.user_id == current_user.id
    )

    result = await db.execute(query)

    cart_item = result.scalar_one_or_none()

    if cart_item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found"
        )

    product_variant_id = cart_item.product_variant_id
    cart_id = cart_item.cart_id

    try:
        await db.delete(cart_item)

        await db.execute(
            update(Cart)
            .where(Cart.id == cart_id)
            .values(updated_at=func.now()))
        
        await db.commit()

        query = select(Cart).options(

            selectinload(Cart.items)
            .selectinload(CartItem.product_variant)
            .selectinload(ProductVariant.product)
            .selectinload(Product.images)

        ).where(Cart.id == cart_item.cart_id)

        result = await db.execute(query)

        cart = result.scalar_one()

    except Exception:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete cart item"
        )

    try:
        cache_exists = await redis_client.exists(cache_key)
        meta_exists = await redis_client.hexists(cache_key, "meta")

        if cache_exists and meta_exists:

            cart_response = CartResponse.model_validate(cart)

            cart_data = cart_response.model_dump(mode="json")

            cart_meta = {
                "id": cart_data["id"],
                "user_id": cart_data["user_id"],
                "created_at": cart_data["created_at"],
                "updated_at": cart_data["updated_at"]
            }

            field = f"variant:{product_variant_id}"

            async with redis_client.pipeline(transaction=True) as pipe:

                pipe.hset(cache_key, "meta", json.dumps(cart_meta))

                pipe.hdel(cache_key, field)

                pipe.expire(cache_key, 300)

                await pipe.execute()

            print("Cart Hash cache updated!")

        else:
            print("No valid Cart cache found, skip cache update!")

    except RedisError as e:
        print(f"Redis unavailable: {e}")
        print("Cart Item deleted successfully, but cache update failed!")

    return {"message": "Cart item deleted successfully"}
