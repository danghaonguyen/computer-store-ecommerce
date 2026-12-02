
prefix_login = "/auth/login"
prefix_warehouse = "/admin/warehouses"
account = {
    "email" : "haonguyen@gmail.com",
    "password" : "password2503"
}

# TEST CREATE WAREHOUSE
async def test_create_warehouse(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    response = await client.post(prefix_warehouse, 
                                 headers={
                                     "Authorization" : f"Bearer {access_token}"
                                 }, 
                                 json={
                                     "name" : "Kho D",
                                     "address" : "Quận Bình Chánh",
                                     "phone" : "0385641127"
                                 })

    assert response.status_code == 201
    assert response.json()["name"] == "Kho D"
    


# TEST GET WAREHOUSES
async def test_get_warehouses(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    response = await client.get(prefix_warehouse, 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, list)
    assert len(data) > 0


# TEST GET WAREHOUSE ID
async def test_get_warehouse_id(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    warehouses_response = await client.get(
        prefix_warehouse,
        headers={
            "Authorization": f"Bearer {access_token}"
        }
    )

    assert warehouses_response.status_code == 200

    warehouses = warehouses_response.json()
    warehouse_id = warehouses[0]["id"]

    response = await client.get(f"{prefix_warehouse}/{warehouse_id}",
                                headers={
                                    "Authorization": f"Bearer {access_token}"
                                    })

    assert response.status_code == 200
    assert response.json()["id"] == warehouse_id


# TEST UPDATE WAREHOUSE BY ID
async def test_update_warehouse(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    warehouses_response = await client.get(prefix_warehouse, 
                                           headers=headers)
    
    assert warehouses_response.status_code == 200

    warehouses = warehouses_response.json()
    warehouse_id = warehouses[1]["id"]

    response = await client.patch(f"{prefix_warehouse}/{warehouse_id}", headers=headers,
                                  json={
                                      "address": "Quận Tân Bình"
                                      })

    assert response.status_code == 200
    assert response.json()["id"] == warehouse_id
    assert response.json()["address"] == "Quận Tân Bình"


# TEST UPDATE WAREHOUSE STATUS
async def test_update_warehouse_status(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}

    warehouses_response = await client.get(prefix_warehouse, headers=headers)
    
    assert warehouses_response.status_code == 200

    warehouses = warehouses_response.json()
    warehouse_id = warehouses[0]["id"]

    response = await client.patch(f"{prefix_warehouse}/{warehouse_id}/status", headers=headers, 
                                  json={
                                      "is_active": True
                                      })

    assert response.status_code == 200
    assert response.json()["id"] == warehouse_id
    assert response.json()["is_active"] is True


# TEST DELETE WAREHOUSE
async def test_delete_warehouse(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {access_token}"}


    warehouses_response = await client.get(prefix_warehouse, headers=headers)

    assert warehouses_response.status_code == 200

    warehouses = warehouses_response.json()
    warehouse_id = warehouses[0]["id"]

    response = await client.delete(f"{prefix_warehouse}/{warehouse_id}", headers=headers)

    assert response.status_code == 200
    assert response.json()["message"] == "Warehouse deleted successfully"