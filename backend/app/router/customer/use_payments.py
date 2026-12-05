import json
from datetime import datetime
from decimal import Decimal
from uuid import uuid4
from zoneinfo import ZoneInfo

import httpx
from fastapi import APIRouter, Depends, HTTPException, status, Body, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database.database import get_db
from app.core.security import require_role

from app.model_database.users.user import User
from app.model_database.orders.order import Order
from app.model_database.payments.payment import Payment
from app.model_database.payments.payment_transaction import PaymentTransaction

from app.schemas.payment import (
    PaymentCheckoutResponse, 
    PaymentDetailResponse,
)

from app.services.momo_service import MoMoService


customer = APIRouter(prefix="/payments", tags=["Payments - Customer"])


# CUSTOMER =====================================
# CREATE PAYMENT
@customer.post("/orders/{order_id}", response_model=PaymentCheckoutResponse, status_code=status.HTTP_201_CREATED)
async def create_payment(order_id: int, db: AsyncSession = Depends(get_db),
                         current_user: User = Depends(require_role("CUSTOMER"))
                         ):

    # Check order
    query = select(Order).options(

        selectinload(Order.items)

    ).where(Order.id == order_id, Order.user_id == current_user.id).with_for_update()

    result = await db.execute(query)

    order = result.scalar_one_or_none()

    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Order not found")

    if order.status != "PENDING":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail="Only pending orders can be paid")


    # Get payment
    query = select(Payment).where(Payment.order_id == order_id).with_for_update()

    result = await db.execute(query)

    payment = result.scalar_one_or_none()

    if payment is not None:

        if payment.payment_status != "FAILED":
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                detail="Payment already exists or is being processed")


        payment.payment_status = "PENDING"
        payment.payment_method = "MOMO"

    else:

        payment = Payment(

        order_id=order.id,
        payment_method="MOMO",
        payment_status="PENDING",
        amount=order.total_amount
        )

        db.add(payment)
        await db.flush()


    amount = int(order.total_amount)

    if Decimal(amount) != order.total_amount or not 1000 <= amount <= 10_000_000:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail="Invalid order amount")


    # Generate transaction code
    app_trans_id = (

        f"{datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')):%y%m%d}"
        f"_{order.id}_{uuid4().hex[:8]}"
    )

    # Create payment transaction
    transaction = PaymentTransaction(

        payment_id=payment.id,
        transaction_code=app_trans_id,
        transaction_type="PAYMENT",
        amount=order.total_amount

    )

    db.add(transaction)
    await db.flush()

    payment_id = payment.id
    transaction_id = transaction.id

    # Save payment before calling MoMo
    await db.commit()

    # Create MoMo order
    momo = MoMoService()

    try:

        response = await momo.create_order(
            amount=amount,
            order_id=app_trans_id,
            order_info=f"Payment for {order.order_number}",
            email=current_user.email
        )

    except Exception as e:

        print("MoMo create order error:", str(e))

        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cannot connect to MoMo, Payment status is pending"
        )

    # Check MoMo response
    if response.get("resultCode") != 0:

        transaction.transaction_status = "FAILED"
        transaction.gateway_response = json.dumps(
            response,
            ensure_ascii=False
        )

        payment.payment_status = "FAILED"

        await db.commit()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=response.get(
                "message",
                "MoMo order creation failed"
            )
        )

    if not response.get("payUrl"):

        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="MoMo did not return payment URL"
        )

    # Save gateway response
    transaction.gateway_response = json.dumps(
        response,
        ensure_ascii=False
    )

    print("MoMo response:", response)

    await db.commit()

    return PaymentCheckoutResponse(
        payment_id=payment_id,
        transaction_id=transaction_id,
        transaction_code=app_trans_id,
        payment_status="PENDING",
        amount=order.total_amount,
        payment_url=response["payUrl"]
    )
  

# CHECK PAYMENT STATUS
@customer.get("/transactions/{transaction_id}/status", response_model=PaymentDetailResponse)
async def check_payment_status(transaction_id: int, db: AsyncSession = Depends(get_db), 
                               current_user: User = Depends(require_role("CUSTOMER"))
                               ):

    # Find transaction belonging to current customer
    query = select(PaymentTransaction).options(
        selectinload(PaymentTransaction.payment)
        .selectinload(Payment.transactions),
        selectinload(PaymentTransaction.payment)
        .selectinload(Payment.order)
    ).join(Payment).join(Order).where(
        PaymentTransaction.id == transaction_id,
        Order.user_id == current_user.id
    ).with_for_update()

    result = await db.execute(query)
    transaction = result.scalar_one_or_none()

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment transaction not found"
        )

    payment = transaction.payment

    # Skip gateway query if transaction already completed
    if transaction.transaction_status in ["SUCCESS", "FAILED"]:
        return PaymentDetailResponse.model_validate(payment)

    # Query MoMo
    momo = MoMoService()

    try:
        response = await momo.get_payment_status(
            order_id=transaction.transaction_code
        )

        print("MoMo payment status:", response)

    except httpx.HTTPError as e:
        print("MoMo query error:", str(e))

        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cannot connect to MoMo"
        )

    result_code = response.get("resultCode")

    # Payment successful
    if result_code == 0:

        transaction.transaction_status = "SUCCESS"
        payment.payment_status = "SUCCESS"
        payment.paid_at = datetime.now(
            ZoneInfo("Asia/Ho_Chi_Minh")
        )

        query = select(Order).where(
            Order.id == payment.order_id
        ).with_for_update()

        result = await db.execute(query)
        order = result.scalar_one()

        order.status = "PROCESSING"

    # Payment is still processing
    elif result_code in (7000, 7002, 9000):
        pass

    # Payment failed
    else:

        transaction.transaction_status = "FAILED"
        payment.payment_status = "FAILED"

    transaction.gateway_response = json.dumps(
        response,
        ensure_ascii=False
    )

    await db.commit()

    await db.refresh(payment)

    await db.refresh(payment, attribute_names=["transactions"])

    return PaymentDetailResponse.model_validate(payment)



# MOMO IPN
@customer.post("/momo/ipn", status_code=status.HTTP_204_NO_CONTENT)
async def momo_ipn(
    callback_data: dict = Body(...),
    db: AsyncSession = Depends(get_db)
):
    momo = MoMoService()

    # Verify signature
    if not momo.verify_ipn(callback_data):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid MoMo signature"
        )

    # Verify partner code
    if callback_data.get("partnerCode") != momo.partner_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid partner code"
        )

    order_id = callback_data.get("orderId")

    if not order_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing order ID"
        )

    # Find transaction
    query = select(PaymentTransaction).options(
        selectinload(PaymentTransaction.payment)
        .selectinload(Payment.order)
    ).where(
        PaymentTransaction.transaction_code == order_id
    ).with_for_update()

    result = await db.execute(query)
    transaction = result.scalar_one_or_none()

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment transaction not found"
        )

    payment = transaction.payment

    # Verify amount
    try:
        callback_amount = Decimal(str(callback_data.get("amount")))
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid payment amount"
        )

    if (
        callback_amount != transaction.amount
        or callback_amount != payment.amount
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment amount mismatch"
        )

    # Prevent duplicate callback from changing completed transaction
    if transaction.transaction_status in ["SUCCESS", "FAILED"]:
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    result_code = callback_data.get("resultCode")

    # Payment successful
    if result_code == 0:

        transaction.transaction_status = "SUCCESS"
        payment.payment_status = "SUCCESS"

        payment.paid_at = datetime.now(
            ZoneInfo("Asia/Ho_Chi_Minh")
        )

        order = payment.order
        order.status = "PROCESSING"

    # Authorized, but not confirmed as captured
    elif result_code == 9000:
        pass

    # Payment failed
    else:
        transaction.transaction_status = "FAILED"
        payment.payment_status = "FAILED"

    transaction.gateway_response = json.dumps(
        callback_data,
        ensure_ascii=False
    )

    await db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)