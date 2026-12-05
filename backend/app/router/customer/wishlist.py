
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database.database import get_db
from app.core.security import require_role
from app.model_database.users.user import User
from app.model_database.carts.wishlist import Wishlist
from app.model_database.products.product_variant import ProductVariant
from app.model_database.products.product import Product
from app.schemas.wishlist import WishlistCreate, WishlistResponse


customer = APIRouter(prefix="/wishlist", tags=["Wishlist - Customer"])


# REUSABLE EAGER LOADING
def wishlist_load_options():
    return (
        selectinload(Wishlist.product_variant)
        .selectinload(ProductVariant.product)
        .selectinload(Product.images),
    )


# GET WISHLIST
@customer.get("", response_model=list[WishlistResponse])
async def get_wishlist(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER"))
):
    query = (
        select(Wishlist)
        .options(*wishlist_load_options())
        .where(Wishlist.user_id == current_user.id)
    )

    result = await db.execute(query)
    wishlists = result.scalars().all()

    return wishlists


# ADD PRODUCT IN WISHLIST
@customer.post(
    "",
    response_model=WishlistResponse,
    status_code=status.HTTP_201_CREATED
)
async def add_product_wishlist(
    wishlist_data: WishlistCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER"))
):
    # CHECK DUPLICATE
    query = (
        select(Wishlist)
        .options(*wishlist_load_options())
        .where(
            Wishlist.user_id == current_user.id,
            Wishlist.product_variant_id == wishlist_data.product_variant_id
        )
    )

    result = await db.execute(query)
    wishlist = result.scalar_one_or_none()

    if wishlist is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Product variant already exists in wishlist"
        )

    # GET PRODUCT VARIANT
    query = (
        select(ProductVariant)
        .options(
            selectinload(ProductVariant.product)
            .selectinload(Product.images)
        )
        .where(ProductVariant.id == wishlist_data.product_variant_id)
    )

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

    wishlist = Wishlist(
        user_id=current_user.id,
        product_variant_id=variant.id
    )

    try:
        db.add(wishlist)
        await db.commit()

        # RELOAD WISHLIST WITH PRODUCT IMAGES
        query = (
            select(Wishlist)
            .options(*wishlist_load_options())
            .where(Wishlist.id == wishlist.id)
        )

        result = await db.execute(query)
        wishlist = result.scalar_one()

    except Exception:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to add product in wishlist"
        )

    return wishlist


# DELETE PRODUCT IN WISHLIST
@customer.delete("/{wishlist_id}")
async def delete_product_wishlist(
    wishlist_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER"))
):
    query = select(Wishlist).where(
        Wishlist.id == wishlist_id,
        Wishlist.user_id == current_user.id
    )

    result = await db.execute(query)
    wishlist = result.scalar_one_or_none()

    if not wishlist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wishlist not found"
        )

    try:
        await db.delete(wishlist)
        await db.commit()

    except Exception:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete product in wishlist"
        )

    return {"message": "Wishlist deleted successfully"}
