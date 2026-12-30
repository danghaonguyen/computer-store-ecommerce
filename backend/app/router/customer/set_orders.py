from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.exc import IntegrityError

from app.core.security import require_role
from app.database.database import get_db
from app.model_database.products.product_variant import ProductVariant
from app.model_database.carts.cart import Cart
from app.model_database.carts.cart_item import CartItem
from app.model_database.orders.order import Order
from app.model_database.orders.order_item import OrderItem
from app.model_database.orders.order_status_history import OrderStatusHistory
from app.model_database.users.user import User
from app.model_database.inventory.inventory import Inventory
from app.model_database.orders.order_item_inventory import OrderItemInventory
from app.model_database.payments.payment_transaction import PaymentTransaction
from app.schemas.order import (
    OrderCreate, 
    OrderDetailResponse, 
    OrderStatusHistoryResponse
)
from datetime import datetime, timezone
from sqlalchemy import func
from app.model_database.promotions.coupon import Coupon
from app.model_database.promotions.coupon_usage import CouponUsage
from app.model_database.payments.payment import Payment
from decimal import Decimal
from uuid import uuid4
from redis.exceptions import RedisError
from app.core.redis import redis_client, RELEASE_IDEMPOTENCY_KEY_SCRIPT, UPDATE_IDEMPOTENCY_KEY_SCRIPT
import json


customer = APIRouter(prefix="/orders", tags=["Orders - Customer"])

# CUSTOMER =============================
# CREATE ORDER
@customer.post("", response_model=OrderDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_order(order_data: OrderCreate, idempotency_key: str = Header(..., alias="Idempotency-Key"),
                       db: AsyncSession = Depends(get_db),
                       current_user: User = Depends(require_role("CUSTOMER"))
                       ):

    # ==================================================
    #1. INITIALIZE IDEMPOTENCY KEY

    cache_key = f"order:idempotency:{current_user.id}:{idempotency_key}"

    # Generate unique token to identify this request
    request_token = uuid4().hex

    # ==================================================
    #2. CHECK EXISTING IDEMPOTENCY KEY IN REDIS

    try:
        cached_result = await redis_client.get(cache_key)

        if cached_result:

            # Parse completed order information from Redis
            cache_data = json.loads(cached_result)

            # ==================================================
            #3. HANDLE PROCESSING REQUEST

            if cache_data["status"] == "PROCESSING":

                # Check whether the Order was already committed to PostgreSQL
                query = select(Order).options(

                    selectinload(Order.items),
                    selectinload(Order.payment).selectinload(Payment.transactions)
                    
                ).where(
                    Order.user_id == current_user.id,
                    Order.idempotency_key == idempotency_key
                )

                result = await db.execute(query)
                order_by_idempotency_key = result.scalar_one_or_none()

                if order_by_idempotency_key:
                    completed_data = {
                        "status": "COMPLETED",
                        "order_id": order_by_idempotency_key.id
                    }

                    try:
                        await redis_client.eval(
                            UPDATE_IDEMPOTENCY_KEY_SCRIPT,
                            1,
                            cache_key,
                            cache_data["token"],
                            json.dumps(completed_data),
                            300
                        )

                    except RedisError:
                        pass

                    return order_by_idempotency_key
                
                raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                                    detail="Order request is being processed")

            # ==================================================
            #4. HANDLE COMPLETED REQUEST

            # Return existing Order if the request was completed
            if cache_data["status"] == "COMPLETED":

                # Find Order by id from Redis to query DB
                query = select(Order).options(

                    selectinload(Order.items),
                    selectinload(Order.payment).selectinload(Payment.transactions)

                ).where(Order.id == cache_data["order_id"],
                        Order.user_id == current_user.id)

                result = await db.execute(query)
                order_by_redis_id = result.scalar_one_or_none()

                if order_by_redis_id:
                    return order_by_redis_id


                # Find Order by Idempotency Key to query DB
                query = select(Order).options(
                    selectinload(Order.items),
                    selectinload(Order.payment).selectinload(Payment.transactions)
                ).where(
                    Order.user_id == current_user.id,
                    Order.idempotency_key == idempotency_key
                )

                result = await db.execute(query)
                order_by_idempotency_key = result.scalar_one_or_none()

                if order_by_idempotency_key:
                    return order_by_idempotency_key

                raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                    detail="Completed order could not be found")

    except RedisError:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                            detail="Order service is temporarily unavailable")

    # ==================================================
    #5. RECOVER ORDER FROM POSTGRESQL

    # Find existing Order from PostgreSQL when Redis key is missing
    if not cached_result:
        query = select(Order).options(

            selectinload(Order.items),
            selectinload(Order.payment).selectinload(Payment.transactions)

        ).where(Order.user_id == current_user.id,
                Order.idempotency_key == idempotency_key)

        result = await db.execute(query)

        existing_order = result.scalar_one_or_none()

        # Return existing Order to prevent duplicate creation
        if existing_order:
            return existing_order

    # ==================================================
    #6. REGISTER NEW REQUEST IN REDIS

    # Register new order request in Redis using SET NX
    try:
        processing_data = {
            "status": "PROCESSING",
            "token": request_token
        }

        is_new_key = await redis_client.set(
            cache_key,
            json.dumps(processing_data),
            nx=True,
            ex=300)

        # Reject duplicate request if the key already exists
        if not is_new_key:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                                detail="Order request is already being processed or submitted")

    except RedisError:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                            detail="Order service is temporarily unavailable")

    # Track whether the Order transaction has been committed
    order_committed = False

    # ==================================================
    #7. VALIDATE CART & CART ITEMS

    try:

        # Check existing PENDING order
        existing_pending_order = await db.scalar(
            select(Order.id).where(
                Order.user_id == current_user.id,
                Order.status == "PENDING"
            )
        )

        if existing_pending_order:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You already have an unpaid order."
            )
        
        # Check cart 
        query = select(Cart).options(

            selectinload(Cart.items)
            .selectinload(CartItem.product_variant)
            .selectinload(ProductVariant.product)

        ).where(Cart.user_id == current_user.id)

        result = await db.execute(query)

        carts = result.scalar_one_or_none()

        if carts is None:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                detail="Cart is empty")

        if not carts.items:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                detail="Cart is empty")

        # Check cart items
        for item in carts.items:
            variant = item.product_variant
            product = variant.product
        
            if not variant.is_active:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                    detail="Product variant is inactive")
        
            if not product.is_active:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                    detail="Product is inactive")

        # ==================================================
        #8. CALCULATE ORDER AMOUNT

        # Total all product for order
        subtotal = Decimal("0.00")

        for item in carts.items:
            price_variant = item.product_variant.price

            subtotal += price_variant * item.quantity

        # Check coupon
        coupon = None
        discount_amount = Decimal("0.00")

        if order_data.coupon_code is not None:

            query = select(Coupon).where(

                Coupon.code == order_data.coupon_code

            ).with_for_update()

            result = await db.execute(query)

            coupon = result.scalar_one_or_none()

            if coupon is None:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                                    detail="Coupon not found")

            if not coupon.is_active:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                                    detail="Coupon is inactive")

            now = datetime.now(timezone.utc)

            if now < coupon.start_at or now > coupon.end_at:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                    detail="Coupon is  not available at this time")

            if subtotal < coupon.minimum_order_amount:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                    detail="Order amount does not meet coupon minium")

            if coupon.usage_limit is not None and coupon.used_count >= coupon.usage_limit:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                    detail="Coupon usage limit exceeded")

            query = select(func.count(CouponUsage.id)).where(

                CouponUsage.coupon_id == coupon.id,
                CouponUsage.user_id == current_user.id

            )

            result = await db.execute(query)

            user_used_count = result.scalar_one()

            if user_used_count >= coupon.usage_limit_per_user:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                                    detail="You have exceeded the coupon usage limit")

            # Calculate discount
            if coupon.discount_type == "PERCENTAGE":

                discount_amount = subtotal * coupon.discount_value / Decimal("100")

                if coupon.maximum_discount_amount is not None:

                    discount_amount = min(discount_amount, coupon.maximum_discount_amount)

            else:
                discount_amount = coupon.discount_value

            # Discount cannot exceed subtotal
            discount_amount = min(discount_amount, subtotal)

        # Create shipping fee and discount amount
        shipping_fee = Decimal("0.00")

        total_amount = subtotal - discount_amount + shipping_fee


        # ==================================================
        #9. CREATE ORDER AND ORDER ITEMS

        order_number = f"ORD-{uuid4().hex[:12].upper()}"

        new_order = Order(

            **order_data.model_dump(exclude={"coupon_code"}),
            user_id=current_user.id,
            order_number=order_number,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            discount_amount=discount_amount,
            total_amount=total_amount,
            items=[],
            idempotency_key=idempotency_key

        )

        db.add(new_order)
        await db.flush()


        for item in carts.items:
            variant = item.product_variant
            product = variant.product

            order_item = OrderItem(

                order_id=new_order.id,
                product_variant_id=variant.id,
                product_name=product.name,
                variant_name=variant.variant_name,
                sku=variant.sku,
                unit_price=variant.price,
                quantity=item.quantity,
                subtotal=variant.price * item.quantity

            )

            new_order.items.append(order_item)


        await db.flush()

        # ==================================================
        #10. ALLOCATE INVENTORY

        # Allocate inventory for order items
        for order_item in new_order.items:

            query = select(Inventory).where(
                Inventory.product_variant_id == order_item.product_variant_id
            ).order_by(Inventory.id).with_for_update()

            result = await db.execute(query)
            inventories = result.scalars().all()

            remaining_quantity = order_item.quantity

            for inventory in inventories:

                available_quantity = inventory.quantity - inventory.reserved_quantity

                if available_quantity <= 0:
                    continue

                reserve_quantity = min(available_quantity, remaining_quantity)

                inventory.reserved_quantity += reserve_quantity

                remaining_quantity -= reserve_quantity

                allocation = OrderItemInventory(
                    order_item_id=order_item.id,
                    inventory_id=inventory.id,
                    quantity=reserve_quantity
                )

                db.add(allocation)

                if remaining_quantity == 0:
                    break

            # Check insufficient stock for this order item
            if remaining_quantity > 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient stock for product variant {order_item.product_variant_id}")


        # ==================================================
        #11. CLEAR CART AND APPLY COUPON

        for item in carts.items:
            await db.delete(item)

        # Create coupon usage
        if coupon is not None:

            coupon_usage = CouponUsage(
                coupon_id=coupon.id,
                user_id=current_user.id,
                order_id=new_order.id,
                discount_amount=discount_amount
            )

            db.add(coupon_usage)

            coupon.used_count += 1


        # ==================================================
        #12. COMMIT ORDER TRANSACTION

        await db.commit()
        order_committed = True


        # ==================================================
        #13. UPDATE IDEMPOTENCY STATUS IN REDIS

        # Update Idempotency Key status to COMPLETED in Redis
        try:
            cache_data = {
                "status": "COMPLETED",
                "order_id": new_order.id
            }

            await redis_client.eval(
                UPDATE_IDEMPOTENCY_KEY_SCRIPT,
                1,
                cache_key,
                request_token,
                json.dumps(cache_data),
                300
            )
        except RedisError:
            pass

        # ==================================================
        #14. REFRESH AND FETCH ORDER

        await db.refresh(new_order)

        order_query = select(Order).options( 
            
            selectinload(Order.items), 
            selectinload(Order.payment).selectinload(Payment.transactions)
            
            ).where(Order.id == new_order.id)

        result = await db.execute(order_query)
        order_result = result.scalar_one()

    # ==================================================
    #15. HANDLE HTTP EXCEPTION

    # Handle business errors and rollback failed transaction
    except HTTPException:
        await db.rollback()

        if not order_committed:
            try:
                await redis_client.eval(
                    RELEASE_IDEMPOTENCY_KEY_SCRIPT,
                    1,
                    cache_key,
                    request_token
                )

            except RedisError:
                pass

        raise

    # ==================================================
    #16. HANDLE INTEGRITY ERROR
    
    # Handle duplicate Idempotency Key in PostgreSQL
    except IntegrityError:
        await db.rollback()

        # Find the Order created by another request
        query = select(Order).options(
            selectinload(Order.items),
            selectinload(Order.payment).selectinload(Payment.transactions)
        ).where(
            Order.user_id == current_user.id,
            Order.idempotency_key == idempotency_key
        )

        result = await db.execute(query)
        order_by_idempotency_key = result.scalar_one_or_none()

        if order_by_idempotency_key:

            cache_data = {
                "status": "COMPLETED",
                "order_id": order_by_idempotency_key.id
            }

            try:
                await redis_client.eval(
                    UPDATE_IDEMPOTENCY_KEY_SCRIPT,
                    1,
                    cache_key,
                    request_token,
                    json.dumps(cache_data),
                    300
                )
            except RedisError:
                pass

            return order_by_idempotency_key

        # Release Redis key if this request still owns it
        try:
            await redis_client.eval(
                RELEASE_IDEMPOTENCY_KEY_SCRIPT,
                1,
                cache_key,
                request_token
            )
        except RedisError:
            pass

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create order due to a database conflict"
        )
    # ==================================================
    #17. HANDLE UNEXPECTED EXCEPTION

    # Handle unexpected errors and rollback failed transaction
    except Exception:
        await db.rollback()

        if not order_committed:
            try:
                await redis_client.eval(
                    RELEASE_IDEMPOTENCY_KEY_SCRIPT,
                    1,
                    cache_key,
                    request_token
                )

            except RedisError:
                pass

        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                    detail="Failed to create order")

    return order_result


# GET ORDER
@customer.get("", response_model=list[OrderDetailResponse])
async def get_order(db: AsyncSession = Depends(get_db),
                    current_user: User = Depends(require_role("CUSTOMER"))
                    ):

    query = select(Order).options(
        selectinload(Order.items),
        selectinload(Order.payment).selectinload(Payment.transactions),
        selectinload(Order.user)
    ).where(Order.user_id == current_user.id).order_by(Order.created_at.desc())

    result = await db.execute(query)

    order = result.scalars().all()

    return order


# GET ORDER ID
@customer.get("/{order_id}", response_model=OrderDetailResponse)
async def get_order_id(order_id: int, db: AsyncSession = Depends(get_db),
                       current_user: User = Depends(require_role("CUSTOMER"))):
    
    query = select(Order).options(
        selectinload(Order.items),
        selectinload(Order.payment).selectinload(Payment.transactions),
        selectinload(Order.user)
    ).where(
        Order.id == order_id,
        Order.user_id == current_user.id
    )

    result = await db.execute(query)
    order = result.scalar_one_or_none()

    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    return order


# GET ORDER STATUS HISTORY
@customer.get("/{order_id}/history", response_model=list[OrderStatusHistoryResponse])
async def get_order_status_history(order_id: int, db: AsyncSession = Depends(get_db),
                                   current_user: User = Depends(require_role("CUSTOMER"))
                                   ):

    query = select(Order).where(Order.id == order_id, Order.user_id == current_user.id)

    result = await db.execute(query)

    order = result.scalar_one_or_none()

    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Order not found")


    query = select(OrderStatusHistory).where(
        OrderStatusHistory.order_id == order_id).order_by(OrderStatusHistory.created_at.asc())

    result = await db.execute(query)

    order_history = result.scalars().all()

    return order_history


# UPDATE ORDER - CANCEL
@customer.patch("/{order_id}/cancel")
async def update_order(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("CUSTOMER"))):
    
    try:
        # 1. Check order
        order = (
            await db.execute(
                select(Order)
                .where(
                    Order.id == order_id,
                    Order.user_id == current_user.id,
                )
                .with_for_update()
            )
        ).scalar_one_or_none()

        if order is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Order not found",
            )

        if order.status != "PENDING":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only pending orders can be cancelled",
            )

        # 2. Check payment
        payment = (
            await db.execute(
                select(Payment)
                .where(Payment.order_id == order.id)
                .with_for_update()
            )
        ).scalar_one_or_none()

        if payment:
            if payment.payment_status == "SUCCESS":
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Paid orders cannot be cancelled",
                )

            # 3. Check transactions
            transactions = (
                await db.execute(
                    select(PaymentTransaction)
                    .where(PaymentTransaction.payment_id == payment.id)
                    .with_for_update()
                )
            ).scalars().all()

            for transaction in transactions:
                if transaction.transaction_status == "SUCCESS":
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Paid orders cannot be cancelled",
                    )

                if transaction.transaction_status == "PENDING":
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail=(
                            "Payment is still pending. "
                            "Please check payment status before cancelling."
                        ),
                    )

        # 4. Release inventory
        allocations = (
            await db.execute(
                select(OrderItemInventory)
                .join(OrderItem)
                .where(OrderItem.order_id == order.id)
            )
        ).scalars().all()

        for allocation in allocations:
            inventory = (
                await db.execute(
                    select(Inventory)
                    .where(Inventory.id == allocation.inventory_id)
                    .with_for_update()
                )
            ).scalar_one()

            inventory.reserved_quantity -= allocation.quantity

        # 5. Cancel order
        order.status = "CANCELLED"

        db.add(
            OrderStatusHistory(
                order_id=order.id,
                changed_by=current_user.id,
                status="CANCELLED",
                note="Order cancelled by customer",
            )
        )

        await db.commit()
        await db.refresh(order)

        return order

    except HTTPException:
        await db.rollback()
        raise

    except Exception:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to cancel order",
        )


