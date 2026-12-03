prefix_login = "/auth/login"
prefix_shipment = "/orders-shipment"

account = {
    "email": "iyo_shinohara@gmail.com",
    "password": "password2503"
}

# TEST VIEW ORDER SHIPMENT NOT FOUND
async def test_customer_view_order_shipment_not_found(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(
        f"{prefix_shipment}/999999/shipment",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


# TEST VIEW SHIPMENT NOT FOUND
async def test_customer_view_shipment_not_found(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(
        f"/shipment/99999",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Shipment not found"


# TEST CUSTOMER VIEW ORDER SHIPMENT SUCCESS
async def test_customer_view_order_shipment_success(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(
        f"{prefix_shipment}/19/shipment",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["order_id"] == 19
    assert data["shipping_status"] == "SHIPPED"


# TEST CUSTOMER CANNOT ACCESS ADMIN SHIPMENTS
async def test_customer_cannot_access_admin_shipments(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(
        "/admin/shipments",
        headers=headers
    )

    assert response.status_code == 403