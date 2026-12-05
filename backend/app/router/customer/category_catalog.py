
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.database import get_db
from app.model_database.products.category import Category
from app.schemas.category import CategoryResponse


customer = APIRouter(
    prefix="/catalog/categories",
    tags=["Customer - Categories"]
)


# GET ACTIVE CATEGORIES
@customer.get("", response_model=list[CategoryResponse])
async def get_categories(
    db: AsyncSession = Depends(get_db)
):
    query = (
        select(Category)
        .where(Category.is_active.is_(True))
        .order_by(Category.name.asc())
    )

    result = await db.execute(query)

    categories = result.scalars().all()

    return categories
