import json
from datetime import datetime
from decimal import Decimal
from zoneinfo import ZoneInfo

import httpx
from fastapi import APIRouter, Body, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.security import require_role
from app.database.database import get_db
from app.model_database.orders.order import Order
from app.model_database.payments.payment import Payment
from app.model_database.payments.payment_transaction import PaymentTransaction
from app.model_database.orders.order_status_history import OrderStatusHistory
from app.model_database.users.user import User
from app.schemas.payment import (
    PaymentCheckoutResponse,
    PaymentDetailResponse,
)
from app.services.zalopay_service import ZaloPayService

customer = APIRouter(prefix="/payments", tags=["Payments - Customer"])


def _build_zalopay_items(order: Order, fallback_amount: int) -> list[dict]:
    items: list[dict] = []
    for idx, item in enumerate(order.items or []):
        itemid = str(getattr(item, "product_id", getattr(item, "id", idx)))
        itemname = str(
            getattr(item, "product_name", getattr(item, "name", f"Item {idx + 1}"))
        )
        itemprice = int(
            getattr(item, "unit_price", getattr(item, "price", fallback_amount))
        )
        itemquantity = int(getattr(item, "quantity", 1))
        items.append(
            {
                "itemid": itemid,
                "itemname": itemname,
                "itemprice": itemprice,
                "itemquantity": itemquantity,
            }
        )

    if not items:
        items.append(
            {
                "itemid": str(order.id),
                "itemname": f"Order {order.order_number}",
                "itemprice": fallback_amount,
                "itemquantity": 1,
            }
        )
    return items


# CUSTOMER =====================================
# CREATE ZALOPAY PAYMENT
@customer.post(
    "/orders/{order_id}",
    response_model=PaymentCheckoutResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_payment(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER")),
):
    query = (
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.id == order_id, Order.user_id == current_user.id)
        .with_for_update()
    )
    order = (await db.execute(query)).scalar_one_or_none()

    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    if order.status != "PENDING":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending orders can be paid",
        )

    amount_decimal = Decimal(str(order.total_amount))

    if amount_decimal != amount_decimal.to_integral_value() or amount_decimal <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order amount",
        )

    amount = int(amount_decimal)

    payment = (
        await db.execute(
            select(Payment).where(Payment.order_id == order_id).with_for_update()
        )
    ).scalar_one_or_none()

    if payment is not None:
        if payment.payment_status != "FAILED":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment already exists or is being processed",
            )
        payment.payment_status = "PENDING"
        payment.payment_method = "ZALOPAY"
        payment.amount = order.total_amount
    else:
        payment = Payment(
            order_id=order.id,
            payment_method="ZALOPAY",
            payment_status="PENDING",
            amount=order.total_amount,
        )
        db.add(payment)
        await db.flush()

    zalopay = ZaloPayService()
    app_trans_id = zalopay.get_app_trans_id(order.id)

    transaction = PaymentTransaction(
        payment_id=payment.id,
        transaction_code=app_trans_id,
        transaction_type="PAYMENT",
        amount=order.total_amount,
        transaction_status="PENDING",
    )
    db.add(transaction)
    await db.flush()

    payment_id = payment.id
    transaction_id = transaction.id
    order_number = order.order_number
    order_total_amount = order.total_amount
    zp_items = _build_zalopay_items(order, amount)

    await db.commit()

    try:
        response = await zalopay.create_order(
            amount=amount,
            app_user=str(current_user.email or current_user.id),
            app_trans_id=app_trans_id,
            description=f"Payment for {order_number}",
            items=zp_items,
        )
    except Exception as e:
        print("ZaloPay create order error:", str(e))
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cannot connect to ZaloPay, Payment status is pending",
        )

    tx_db = (
        await db.execute(
            select(PaymentTransaction)
            .options(selectinload(PaymentTransaction.payment))
            .where(PaymentTransaction.id == transaction_id)
            .with_for_update()
        )
    ).scalar_one()

    tx_db.gateway_response = json.dumps(response, ensure_ascii=False)

    if response.get("return_code") != 1:
        tx_db.transaction_status = "FAILED"
        tx_db.payment.payment_status = "FAILED"
        await db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=response.get("return_message")
            or response.get("sub_return_message")
            or "ZaloPay order creation failed",
        )

    payment_url = response.get("order_url")
    if not payment_url:
        await db.commit()
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="ZaloPay did not return payment URL",
        )

    # Lưu payment URL vào PaymentTransaction
    tx_db.payment_url = payment_url

    await db.commit()
    return PaymentCheckoutResponse(
        payment_id=payment_id,
        transaction_id=transaction_id,
        transaction_code=app_trans_id,
        payment_status="PENDING",
        amount=order_total_amount,
        payment_url=payment_url,
    )

# RECOVER PAYMENT CHECKOUT
@customer.get("/transactions/{transaction_id}/checkout", response_model=PaymentCheckoutResponse)
async def get_payment_checkout(
    transaction_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER"))):

    query = (
        select(PaymentTransaction)
        .options(selectinload(PaymentTransaction.payment))
        .join(Payment)
        .join(Order)
        .where(
            PaymentTransaction.id == transaction_id,
            Order.user_id == current_user.id,
        )
    )

    transaction = (await db.execute(query)).scalar_one_or_none()

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment transaction not found",
        )

    if transaction.transaction_status != "PENDING":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment transaction is not pending",
        )

    if not transaction.payment_url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment URL not available",
        )

    return PaymentCheckoutResponse(
        payment_id=transaction.payment_id,
        transaction_id=transaction.id,
        transaction_code=transaction.transaction_code,
        payment_status=transaction.transaction_status,
        amount=transaction.amount,
        payment_url=transaction.payment_url,
    )

# CHECK ZALOPAY PAYMENT STATUS
@customer.get(
    "/transactions/{transaction_id}/status",
    response_model=PaymentDetailResponse,
)
async def check_payment_status(
    transaction_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER")),
):
    query = (
        select(PaymentTransaction)
        .options(
            selectinload(PaymentTransaction.payment).selectinload(Payment.transactions),
            selectinload(PaymentTransaction.payment).selectinload(Payment.order),
        )
        .join(Payment)
        .join(Order)
        .where(
            PaymentTransaction.id == transaction_id,
            Order.user_id == current_user.id,
        )
        .with_for_update()
    )
    transaction = (await db.execute(query)).scalar_one_or_none()

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment transaction not found",
        )

    payment = transaction.payment

    if transaction.transaction_status in ["SUCCESS", "FAILED"]:
        return PaymentDetailResponse.model_validate(payment)

    zalopay = ZaloPayService()
    try:
        response = await zalopay.get_payment_status(
            app_trans_id=transaction.transaction_code
        )
    except httpx.HTTPError as e:
        print("ZaloPay query error:", str(e))
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cannot connect to ZaloPay",
        )

    return_code = response.get("return_code")
    if return_code == 1:
        transaction.transaction_status = "SUCCESS"
        payment.payment_status = "SUCCESS"
        payment.paid_at = datetime.now(ZoneInfo("Asia/Ho_Chi_Minh"))

        order = (
            await db.execute(
                select(Order).where(Order.id == payment.order_id).with_for_update()
            )
        ).scalar_one()
        order.status = "PROCESSING"

        db.add(
            OrderStatusHistory(
                order_id=order.id,
                changed_by=current_user.id,
                status="PROCESSING",
                note="Payment successful via ZaloPay"
            )
        )
    elif return_code == 3:
        pass
    else:
        transaction.transaction_status = "FAILED"
        payment.payment_status = "FAILED"

    transaction.gateway_response = json.dumps(response, ensure_ascii=False)
    await db.commit()
    await db.refresh(payment)
    await db.refresh(payment, attribute_names=["transactions"])
    return PaymentDetailResponse.model_validate(payment)


# ZALOPAY CALLBACK
@customer.post("/zalopay/callback")
async def zalopay_callback(
    callback_data: dict = Body(...),
    db: AsyncSession = Depends(get_db),
):

    print("========== ZALOPAY CALLBACK RECEIVED ==========")
    print("CALLBACK DATA:", callback_data)
    zalopay = ZaloPayService()
    decoded = zalopay.verify_callback(callback_data)
    if decoded is None:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"return_code": -1, "return_message": "mac not equal"},
        )

    app_trans_id = decoded.get("app_trans_id")
    if not app_trans_id:
        return JSONResponse(
            content={"return_code": 2, "return_message": "missing app_trans_id"},
        )

    transaction = (
        await db.execute(
            select(PaymentTransaction)
            .options(
                selectinload(PaymentTransaction.payment).selectinload(Payment.order)
            )
            .where(PaymentTransaction.transaction_code == app_trans_id)
            .with_for_update()
        )
    ).scalar_one_or_none()

    if transaction is None:
        return JSONResponse(
            content={"return_code": 2, "return_message": "transaction not found"},
        )

    payment = transaction.payment
    callback_amount = Decimal(str(decoded.get("amount", 0)))
    if callback_amount != transaction.amount or callback_amount != payment.amount:
        return JSONResponse(
            content={"return_code": 2, "return_message": "amount mismatch"},
        )

    if transaction.transaction_status in ["SUCCESS", "FAILED"]:
        return JSONResponse(
            content={"return_code": 1, "return_message": "already processed"},
        )

    transaction.transaction_status = "SUCCESS"
    payment.payment_status = "SUCCESS"
    payment.paid_at = datetime.now(ZoneInfo("Asia/Ho_Chi_Minh"))
    payment.order.status = "PROCESSING"
    db.add(
    OrderStatusHistory(
        order_id=payment.order.id,
        changed_by=payment.order.user_id,
        status="PROCESSING",
        note="Payment successful via ZaloPay callback"
        )
    )
    transaction.gateway_response = json.dumps(decoded, ensure_ascii=False)

    await db.commit()
    return JSONResponse(content={"return_code": 1, "return_message": "success"})
