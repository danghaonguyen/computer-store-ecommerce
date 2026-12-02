
prefix_login = "/auth/login"
prefix_stock_movement = "/admin/stock-movements"

account = {
    "email": "haonguyen@gmail.com",
    "password": "password2503"
}

# TEST CREATE STOCK MOVEMENT
async def test_create_stock_movement(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    response = await client.post(
        prefix_stock_movement,
        headers={"Authorization": f"Bearer {access_token}"},
        json={
            "inventory_id": 5,
            "supplier_id": 1,
            "movement_type": "IN",
            "quantity": 10,
            "note": "Import stock test"
        }
    )

    assert response.status_code == 201
    assert response.json()["inventory_id"] == 5
    assert response.json()["supplier_id"] == 1
    assert response.json()["movement_type"] == "IN"
    assert response.json()["quantity"] == 10
    assert response.json()["note"] == "Import stock test"



# TEST GET STOCK MOVEMENTS
async def test_get_stock_movements(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    response = await client.get(
        prefix_stock_movement,
        headers={"Authorization": f"Bearer {access_token}"}
    )

    assert response.status_code == 200

    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0


# TEST GET STOCK MOVEMENT ID
async def test_get_stock_movement_id(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    movements_response = await client.get(
        prefix_stock_movement,
        headers=headers
    )
    assert movements_response.status_code == 200

    movements = movements_response.json()
    movement_id = movements[0]["id"]

    response = await client.get(
        f"{prefix_stock_movement}/{movement_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["id"] == movement_id