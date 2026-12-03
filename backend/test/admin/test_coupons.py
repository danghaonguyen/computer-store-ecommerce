from decimal import Decimal

prefix_login = "/auth/login"
prefix_coupon = "/admin/coupons"

account = {
    "email": "haonguyen@gmail.com",
    "password": "password2503"
}


# TEST CREATE COUPON
async def test_create_coupon(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    coupon_code = "TESTCOUPONS-2"

    response = await client.post(
        prefix_coupon,
        headers=headers,
        json={
            "code": coupon_code,
            "description": "Test coupon 2",
            "discount_type": "PERCENTAGE",
            "discount_value": "10",
            "minimum_order_amount": "100000",
            "maximum_discount_amount": "50000",
            "usage_limit": 100,
            "usage_limit_per_user": 1,
            "start_at": "2026-12-01T00:00:00+07:00",
            "end_at": "2027-12-31T23:59:59+07:00"
        }
    )

    assert response.status_code == 201

    coupon = response.json()

    assert coupon["code"] == coupon_code
    assert coupon["discount_type"] == "PERCENTAGE"
    assert Decimal(coupon["discount_value"]) == Decimal("10")
    assert coupon["is_active"] is True
    assert coupon["used_count"] == 0


# TEST GET ALL COUPONS
async def test_get_all_coupons(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.get(
        prefix_coupon,
        headers=headers
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


# TEST GET COUPON BY ID
async def test_get_coupon_id(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    coupon_response = await client.get(prefix_coupon, headers=headers)

    assert coupon_response.status_code == 200

    coupons = coupon_response.json()
    coupon_id = coupons[0]["id"]

    response = await client.get(
        f"{prefix_coupon}/{coupon_id}",
        headers=headers
    )

    assert response.status_code == 200

    coupon = response.json()

    assert coupon["id"] == 1
    assert "code" in coupon
    assert "discount_type" in coupon
    assert "discount_value" in coupon



# TEST UPDATE COUPON
async def test_update_coupon_id(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    coupon_response = await client.get(prefix_coupon, headers=headers)
    
    assert coupon_response.status_code == 200
    
    coupons = coupon_response.json()
    coupon_id = coupons[0]["id"]

    response = await client.patch(
        f"{prefix_coupon}/{coupon_id}",
        headers=headers,
        json={
            "description": "Updated test coupon",
            "discount_value": "15",
            "minimum_order_amount": "150000"
        }
    )

    assert response.status_code == 200

    coupon = response.json()

    assert coupon["description"] == "Updated test coupon"
    assert Decimal(coupon["discount_value"]) == Decimal("15")
    assert Decimal(coupon["minimum_order_amount"]) == Decimal("150000")



# TEST UPDATE COUPON STATUS
async def test_update_coupon_status(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    coupon_response = await client.get(prefix_coupon, headers=headers)
    
    assert coupon_response.status_code == 200
    
    coupons = coupon_response.json()
    coupon_id = coupons[0]["id"]

    response = await client.patch(
        f"{prefix_coupon}/{coupon_id}/status",
        headers=headers,
        json={
            "is_active": False
        }
    )

    assert response.status_code == 200

    coupon = response.json()

    assert coupon["id"] == coupon_id
    assert coupon["is_active"] is False