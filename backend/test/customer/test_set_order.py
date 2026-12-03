
prefix_login = "/auth/login"
prefix_order = "/orders"

account = {
    "email": "haonguyen@gmail.com",
    "password": "password2503"
}

# TEST CREATE ORDER
async def test_create_order(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    response = await client.post(
        prefix_order,
        headers={"Authorization": f"Bearer {access_token}"},
        json={
            "recipient_name": "Hao Nguyen 1",
            "recipient_phone": "4645676876",
            "shipping_province": "Ho Chi Minh",
            "shipping_district": "District 1",
            "shipping_ward": "Ben Thanh",
            "shipping_address": "123 Nguyen Hue",
            "note": "Test order 1",
            "coupon_code": "TESTCOUPONS-1"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["user_id"] is not None
    assert data["order_number"].startswith("ORD-")
    assert data["status"] == "PENDING"
    assert len(data["items"]) > 0
    assert data["subtotal"] is not None
    assert data["total_amount"] is not None



# TEST GET ORDERS
async def test_get_orders(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    response = await client.get(
        prefix_order,
        headers={"Authorization": f"Bearer {access_token}"}
    )

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, list)
    assert len(data) > 0

    assert "order_number" in data[0]
    assert "items" in data[0]


# TEST GET ORDER ID
async def test_get_order_id(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(
        prefix_order,
        headers=headers
    )
    assert orders_response.status_code == 200

    orders = orders_response.json()
    order_id = orders[0]["id"]

    response = await client.get(
        f"{prefix_order}/{order_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["id"] == order_id
    assert isinstance(response.json()["items"], list)


    # TEST GET ORDER STATUS HISTORY
async def test_get_order_status_history(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(
        prefix_order,
        headers=headers
    )
    assert orders_response.status_code == 200

    orders = orders_response.json()
    order_id = orders[0]["id"]

    response = await client.get(
        f"{prefix_order}/{order_id}/history",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()
    assert isinstance(data, list)


# TEST CANCEL ORDER
async def test_cancel_order(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200
    
    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(
        prefix_order,
        headers=headers
    )
    assert orders_response.status_code == 200

    orders = orders_response.json()

    # Find a PENDING order
    pending_orders = [
        order for order in orders
        if order["status"] == "PENDING"
    ]

    assert len(pending_orders) > 0

    order_id = pending_orders[0]["id"]

    response = await client.patch(
        f"{prefix_order}/{order_id}/cancel",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["id"] == order_id
    assert response.json()["status"] == "CANCELLED"