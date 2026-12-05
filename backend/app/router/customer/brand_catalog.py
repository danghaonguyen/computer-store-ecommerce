
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.database import get_db
from app.model_database.products.brand import Brand
from app.schemas.brand import BrandResponse


customer = APIRouter(
    prefix="/catalog/brands",
    tags=["Customer - Brands"]
)


# GET ACTIVE BRANDS
@customer.get("", response_model=list[BrandResponse])
async def get_brands(
    db: AsyncSession = Depends(get_db)
):
    query = (
        select(Brand)
        .where(Brand.is_active.is_(True))
        .order_by(Brand.name.asc())
    )

    result = await db.execute(query)

    brands = result.scalars().all()

    return brands
