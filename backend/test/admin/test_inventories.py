
prefix_login = "/auth/login"
prefix_inventory = "/admin/inventories"

account = {
    "email": "haonguyen@gmail.com",
    "password": "password2503"
}

# TEST CREATE INVENTORY
async def test_create_inventory(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    response = await client.post(
        prefix_inventory,
        headers={"Authorization": f"Bearer {access_token}"},
        json={
            "warehouse_id": 5,
            "product_variant_id": 3
        }
    )

    assert response.status_code == 201
    assert response.json()["warehouse_id"] == 5
    assert response.json()["product_variant_id"] == 3
    assert response.json()["quantity"] == 0
    assert response.json()["reserved_quantity"] == 0


# TEST GET INVENTORIES
async def test_get_inventories(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    response = await client.get(
        prefix_inventory,
        headers={"Authorization": f"Bearer {access_token}"}
    )

    assert response.status_code == 200

    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0


# TEST GET INVENTORY ID
async def test_get_inventory_id(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200
    
    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    inventories_response = await client.get(
        prefix_inventory,
        headers=headers
    )
    assert inventories_response.status_code == 200

    inventories = inventories_response.json()
    inventory_id = inventories[0]["id"]

    response = await client.get(
        f"{prefix_inventory}/{inventory_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["id"] == inventory_id