from decimal import Decimal

prefix_login = "/auth/login"
prefix_coupon = "/coupons"

account = {
    "email": "haonguyen@gmail.com",
    "password": "password2503"
}


# TEST VALIDATE COUPON SUCCESS
async def test_validate_coupon_success(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_coupon}/validate",
        headers=headers,
        json={
            "code": "TESTCOUPONS-1",
            "subtotal": "200000"
        }
    )
    print(response.json())
    assert response.status_code == 200
    

    coupon = response.json()

    assert coupon["discount_type"] == "PERCENTAGE"
    assert Decimal(coupon["subtotal"]) == Decimal("200000")
    assert Decimal(coupon["discount_amount"]) == Decimal("20000")
    assert Decimal(coupon["total_after_discount"]) == Decimal("180000")


# TEST COUPON NOT FOUND
async def test_coupon_not_found(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_coupon}/validate",
        headers=headers,
        json={
            "code": "COUPON_NOT_EXIST",
            "subtotal": "200000"
        }
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Coupon not found"


# TEST COUPON INACTIVE
async def test_coupon_inactive(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_coupon}/validate",
        headers=headers,
        json={
            "code": "TESTCOUPON",
            "subtotal": "200000"
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Coupon is inactive"


# TEST COUPON NOT AVAILABLE AT THIS TIME
async def test_coupon_not_available_at_this_time(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_coupon}/validate",
        headers=headers,
        json={
            "code": "BLACKFRIDAY",
            "subtotal": "200000"
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Coupon is not available at this time"


# TEST MINIMUM ORDER AMOUNT NOT MET
async def test_minimum_order_amount_not_met(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_coupon}/validate",
        headers=headers,
        json={
            "code": "TESTCOUPONS-1",
            "subtotal": "50000"
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Order amount does not meet coupon minium"


# TEST COUPON USAGE LIMIT EXCEEDED
async def test_coupon_usage_limit_exceeded(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_coupon}/validate",
        headers=headers,
        json={
            "code": "TESTCOUPONS",
            "subtotal": "200000"
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Coupon usage limit exceeded"


# TEST USER USAGE LIMIT EXCEEDED
async def test_user_usage_limit_exceeded(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_coupon}/validate",
        headers=headers,
        json={
            "code": "TESTCOUPONS",
            "subtotal": "200000"
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "You have exceeded the coupon usage limit"



# TEST FIXED DISCOUNT
async def test_validate_coupon_fixed_discount(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_coupon}/validate",
        headers=headers,
        json={
            "code": "FIXED001",
            "subtotal": "200000"
        }
    )
    print(response.json())

    assert response.status_code == 200

    coupon = response.json()


    assert coupon["discount_type"] == "FIXED"
    assert Decimal(coupon["subtotal"]) == Decimal("200000")
    assert Decimal(coupon["discount_amount"]) == Decimal("200000")
    assert Decimal(coupon["total_after_discount"]) == Decimal("0")
