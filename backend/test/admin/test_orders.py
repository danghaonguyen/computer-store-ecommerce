prefix_login = "/auth/login"
prefix_order = "/admin/orders"

account = {
    "email": "haonguyen@gmail.com",
    "password": "password2503"
}


# TEST GET ALL ORDERS
async def test_get_orders(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.get(prefix_order, headers=headers)

    assert response.status_code == 200

    orders = response.json()

    assert isinstance(orders, list)

    if orders:
        assert "id" in orders[0]
        assert "order_number" in orders[0]
        assert "status" in orders[0]



# TEST GET ORDER ID
async def test_get_order_id(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(prefix_order, headers=headers)

    assert orders_response.status_code == 200

    orders = orders_response.json()
    assert len(orders) > 0

    order_id = orders[0]["id"]

    response = await client.get(
        f"{prefix_order}/{order_id}",
        headers=headers
    )

    assert response.status_code == 200

    order = response.json()

    assert order["id"] == order_id
    assert "order_number" in order
    assert "items" in order
    assert isinstance(order["items"], list)


# TEST GET ORDER STATUS HISTORY
async def test_get_order_status_history(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(prefix_order, headers=headers)

    assert orders_response.status_code == 200

    orders = orders_response.json()

    assert len(orders) > 0

    order_id = orders[0]["id"]

    response = await client.get(
        f"{prefix_order}/{order_id}/history",
        headers=headers
    )

    assert response.status_code == 200

    history = response.json()

    assert isinstance(history, list)

    if history:
        assert "order_id" in history[0]
        assert "status" in history[0]
        assert "changed_by" in history[0]


# TEST UPDATE ORDER STATUS
async def test_update_order_status(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(prefix_order, headers=headers)
    assert orders_response.status_code == 200

    orders = orders_response.json()

    pending_orders = [
        order for order in orders
        if order["status"] == "PENDING"
    ]

    assert len(pending_orders) > 0

    order_id = pending_orders[0]["id"]

    response = await client.patch(
        f"{prefix_order}/{order_id}/status",
        headers=headers,
        json={
            "status": "CONFIRMED",
            "note": "Order confirmed by admin"
        }
    )

    assert response.status_code == 200

    order = response.json()

    assert order["id"] == order_id
    assert order["status"] == "CONFIRMED"



# TEST UPDATE ORDER STATUS TO PROCESSING
async def test_update_order_status_to_processing(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(prefix_order, headers=headers)

    assert orders_response.status_code == 200

    orders = orders_response.json()

    confirmed_orders = [
        order for order in orders
        if order["status"] == "CONFIRMED"
    ]

    assert len(confirmed_orders) > 0

    order_id = confirmed_orders[0]["id"]

    response = await client.patch(
        f"{prefix_order}/{order_id}/status",
        headers=headers,
        json={
            "status": "PROCESSING",
            "note": "Order is being processed"
        }
    )

    assert response.status_code == 200

    order = response.json()

    assert order["id"] == order_id
    assert order["status"] == "PROCESSING"


# TEST UPDATE ORDER STATUS TO SHIPPED
async def test_update_order_status_to_shipped(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(prefix_order, headers=headers)

    assert orders_response.status_code == 200

    orders = orders_response.json()

    processing_orders = [
        order for order in orders
        if order["status"] == "PROCESSING"
    ]

    assert len(processing_orders) > 0

    order_id = processing_orders[0]["id"]

    response = await client.patch(
        f"{prefix_order}/{order_id}/status",
        headers=headers,
        json={
            "status": "SHIPPED",
            "note": "Order has been shipped"
        }
    )

    assert response.status_code == 200

    order = response.json()

    assert order["id"] == order_id
    assert order["status"] == "SHIPPED"


# TEST UPDATE ORDER STATUS TO DELIVERED
async def test_update_order_status_to_delivered(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(prefix_order, headers=headers)

    assert orders_response.status_code == 200

    orders = orders_response.json()

    shipped_orders = [
        order for order in orders
        if order["status"] == "SHIPPED"
    ]

    assert len(shipped_orders) > 0

    order_id = shipped_orders[0]["id"]

    response = await client.patch(
        f"{prefix_order}/{order_id}/status",
        headers=headers,
        json={
            "status": "DELIVERED",
            "note": "Order delivered successfully"
        }
    )

    assert response.status_code == 200

    order = response.json()

    assert order["id"] == order_id
    assert order["status"] == "DELIVERED"


# TEST VERIFY STOCK MOVEMENT AFTER DELIVERY
async def test_verify_stock_movement_after_delivery(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    orders_response = await client.get(prefix_order, headers=headers)
    
    assert orders_response.status_code == 200

    orders = orders_response.json()

    delivered_orders = [
        order for order in orders
        if order["status"] == "DELIVERED"
    ]

    assert len(delivered_orders) > 0

    order_number = delivered_orders[0]["order_number"]

    response = await client.get(
        "/admin/stock-movements",
        headers=headers
    )

    assert response.status_code == 200

    movements = response.json()

    order_movements = [
        movement for movement in movements
        if movement["note"] == f"Order delivered: {order_number}"
    ]

    assert len(order_movements) > 0

    for movement in order_movements:
        assert movement["movement_type"] == "OUT"