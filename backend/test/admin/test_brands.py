from uuid import uuid4

prefix_login = "/auth/login"
prefix_brand = "/admin/brands"


# TEST CREATE CATEGORY
async def test_create_category(client):

    unique_id = uuid4().hex[:10]

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    response = await client.post(prefix_brand, 
                                 headers={
                                     "Authorization" : f"Bearer {access_token}"
                                 },
                                 json={
                                     "name" : f"Test_brand_{unique_id}",
                                     "slug" : f"test_brand_{unique_id}",
                                     "description" : "test brand",
                                     "logo_url" : f"test_brand_{unique_id}.jpg",
                                 })

    assert response.status_code == 201
    assert response.json()["name"] == f"Test_brand_{unique_id}"
    assert response.json()["slug"] == f"test_brand_{unique_id}"


# TEST GET CATEGORIES
async def test_get_categories(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password" : "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    response = await client.get(prefix_brand, 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200

    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0


# TEST GET CATEGORY BY ID
async def test_get_category_id(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    brand_response = await client.get(prefix_brand, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert brand_response.status_code == 200

    brands = brand_response.json()
    brand_id = brands[1]["id"]

    response = await client.get(f"{prefix_brand}/{brand_id}",
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200
    assert response.json()["id"] == brand_id


# TEST UPDATE CATEGORY
async def test_update_category_id(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password" : "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    brand_response = await client.get(prefix_brand, 
                                         headers={
                                             "Authorization" : f"Bearer {access_token}"
                                         })

    assert brand_response.status_code == 200

    brands = brand_response.json()
    brand_id = brands[1]["id"]

    response = await client.patch(f"{prefix_brand}/{brand_id}", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  }, json={
                                      "name" : "GIGABYTE",
                                      "slug" : "gigabyte",
                                      "description" : "Hãng GIGABYE"
                                  })

    assert response.status_code == 200
    assert response.json()["id"] == brand_id
    assert response.json()["name"] == "GIGABYTE"
    assert response.json()["slug"] == "gigabyte"
    assert response.json()["description"] == "Hãng GIGABYE"


# TEST UPDATE CATEGORY STATUS
async def test_update_category_status(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    brand_response = await client.get(prefix_brand, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert brand_response.status_code == 200

    brands = brand_response.json()
    brand_id = brands[1]["id"]

    response = await client.patch(f"{prefix_brand}/{brand_id}/status", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  },
                                  json={
                                      "is_active" : False
                                  })

    assert response.status_code == 200
    assert response.json()["id"] == brand_id
    assert response.json()["is_active"] is False


# TEST DELETE CATEGORY
async def test_delete_category(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    category_response = await client.get(prefix_brand, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert category_response.status_code == 200

    brands = category_response.json()
    brand_id = brands[1]["id"]

    response = await client.delete(f"{prefix_brand}/{brand_id}", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  })

    assert response.status_code == 200
    assert response.json()["message"] == "Brand deleted successfully"
