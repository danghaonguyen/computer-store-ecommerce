prefix_login = "/auth/login"
prefix_shipment = "/admin/shipments"

account = {
    "email": "haonguyen@gmail.com",
    "password": "password2503"
}

# TEST GET ALL SHIPMENT
async def test_admin_get_shipments(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(
        prefix_shipment,
        headers=headers
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


# TEST GET SHIPMENT NOT FOUND
async def test_admin_get_shipment_not_found(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(
        f"{prefix_shipment}/999999",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Shipment not found"


# TEST ADMIN UPDATE SHIPMENT NOT FOUND
async def test_admin_update_shipment_not_found(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch(
        f"{prefix_shipment}/999999",
        headers=headers,
        json={
            "shipping_provider": "GHN"
        }
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Shipment not found"


# TEST ADMIN GET SHIPMENT BY ID
async def test_admin_get_shipment_by_id_success(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(
        f"{prefix_shipment}/1",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["id"] == 1
    assert "order_id" in data
    assert "shipping_status" in data

# TEST ADMIN UPDATE SHIPMENT SUCCESS
async def test_admin_update_shipment_success(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch(
        f"{prefix_shipment}/1",
        headers=headers,
        json={
            "shipping_provider": "GHN Express"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["id"] == 1
    assert data["shipping_provider"] == "GHN Express"
    assert data["shipping_status"] == "SHIPPED"


# TEST ADMIN UPADATE SHIPMENT INVALID STATUS
async def test_admin_update_shipment_invalid_status(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch(
        f"{prefix_shipment}/1",
        headers=headers,
        json={
            "shipping_status": "ON_THE_WAY"
        }
    )

    assert response.status_code == 422


# TEST ADMIN UPDATE SHIPMENT NEGATIVE FEE
async def test_admin_update_shipment_negative_fee(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch(
        f"{prefix_shipment}/1",
        headers=headers,
        json={
            "shipping_fee": "-10000"
        }
    )

    assert response.status_code == 422


# TEST ADMIN UPDATE SHIPMENT NULLABLE FIELD
async def test_admin_update_shipment_nullable_field(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch(
        f"{prefix_shipment}/1",
        headers=headers,
        json={
            "shipping_provider": None
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["shipping_provider"] is None


# TEST ADMIN CREATE SHIPMENT ORDER NOT FOUND
async def test_admin_create_shipment_order_not_found(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(
        prefix_shipment,
        headers=headers,
        json={
            "order_id": 999999,
            "shipping_provider": "GHN",
            "tracking_number": "TEST-SHIP-NOT-FOUND",
            "shipping_fee": "30000.00"
        }
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


# TEST ADMIN CREATE SHIPMENT ALREADY EXISTS
async def test_admin_create_shipment_already_exists(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(
        prefix_shipment,
        headers=headers,
        json={
            "order_id": 19,
            "shipping_provider": "GHN",
            "tracking_number": "TEST-SHIP-EXISTS",
            "shipping_fee": "30000.00"
        }
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "Shipment already exists for this order"


# TEST ADMIN CREATE SHIPMENT ORDER NOT PROCESSING
async def test_admin_create_shipment_order_not_processing(client):
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(
        prefix_shipment,
        headers=headers,
        json={
            "order_id": 20,
            "shipping_provider": "GHN",
            "tracking_number": "TEST-SHIP-NOT-PROCESSING",
            "shipping_fee": "30000.00"
        }
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Order must be in PROCESSING status to create shipment"
    )