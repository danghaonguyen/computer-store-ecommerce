
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field


# CREATE REVIEW
class ReviewImageCreate(BaseModel):
    image_url: str = Field(min_length=1, max_length=500)


class ReviewCreate(BaseModel):
    product_id: int
    rating: int = Field(ge=1, le=5)
    comment: str | None = None
    images: list[ReviewImageCreate] = Field(default_factory=list)


# REVIEW IMAGE RESPONSE
class ReviewImageResponse(BaseModel):
    id: int
    review_id: int
    image_url: str
    created_at: datetime

    model_config = {"from_attributes": True}


# USER INFORMATION IN REVIEW
class ReviewUserInfo(BaseModel):
    id: int
    username: str
    full_name: str
    email: str
    phone: str | None

    model_config = {"from_attributes": True}


# PRODUCT INFORMATION IN REVIEW
class ReviewProductInfo(BaseModel):
    id: int
    name: str
    slug: str
    base_price: Decimal

    model_config = {"from_attributes": True}


# ORDER INFORMATION IN REVIEW
class ReviewOrderInfo(BaseModel):
    id: int
    order_number: str
    status: str
    total_amount: Decimal

    model_config = {"from_attributes": True}


# OUTPUT REVIEW
class ReviewResponse(BaseModel):
    id: int

    user_id: int
    product_id: int
    order_id: int | None

    user: ReviewUserInfo
    product: ReviewProductInfo
    order: ReviewOrderInfo | None

    rating: int
    comment: str | None

    created_at: datetime
    updated_at: datetime

    images: list[ReviewImageResponse]

    model_config = {"from_attributes": True}


# UPDATE REVIEW
class ReviewUpdate(BaseModel):
    rating: int | None = Field(default=None, ge=1, le=5)
    comment: str | None = None
