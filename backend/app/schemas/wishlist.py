
from pydantic import BaseModel
from datetime import datetime

from app.schemas.product_variant import ProductVariantResponse
from app.schemas.product import ProductCatalogListResponse


# ADD PRODUCT IN WISHLIST
class WishlistCreate(BaseModel):
    product_variant_id: int


# PRODUCT VARIANT WITH PRODUCT INFORMATION
class WishlistProductVariantResponse(ProductVariantResponse):
    product: ProductCatalogListResponse


# OUTPUT WISHLIST
class WishlistResponse(BaseModel):
    id: int
    user_id: int
    product_variant_id: int
    created_at: datetime
    product_variant: WishlistProductVariantResponse

    model_config = {"from_attributes": True}
