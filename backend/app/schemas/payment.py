
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field


class PaymentUserInfo(BaseModel):
    id: int
    username: str
    full_name: str
    email: str
    phone: str | None

    model_config = {"from_attributes": True}


class PaymentOrderInfo(BaseModel):
    id: int
    order_number: str
    status: str

    # Người nhận hàng
    recipient_name: str
    recipient_phone: str

    shipping_province: str | None = None
    shipping_district: str | None = None
    shipping_ward: str | None = None
    shipping_address: str | None = None

    # Người đặt hàng
    user: PaymentUserInfo

    model_config = {"from_attributes": True}


class PaymentTransactionResponse(BaseModel):
    id: int
    transaction_code: str | None
    transaction_type: str
    transaction_status: str
    amount: Decimal
    created_at: datetime

    model_config = {"from_attributes": True}


class PaymentResponse(BaseModel):
    id: int
    order_id: int
    order: PaymentOrderInfo

    payment_method: str
    payment_status: str
    amount: Decimal
    paid_at: datetime | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PaymentDetailResponse(PaymentResponse):
    transactions: list[PaymentTransactionResponse] = Field(default_factory=list)


class PaymentCheckoutResponse(BaseModel):
    payment_id: int
    transaction_id: int
    transaction_code: str
    payment_status: str
    amount: Decimal
    payment_url: str


class ZaloPayCallbackRequest(BaseModel):
    data: str
    mac: str
    type: int
