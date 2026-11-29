from uuid import uuid4

prefix_login = "/auth/login"
prefix_category = "/admin/categories"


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

    response = await client.post(prefix_category, 
                                 headers={
                                     "Authorization" : f"Bearer {access_token}"
                                 },
                                 json={
                                     "name" : f"Test_category_{unique_id}",
                                     "slug" : f"test_category_{unique_id}",
                                     "description" : "test category",
                                     "image_url" : f"test_category_{unique_id}.jpg",
                                     "parent_id": 6
                                 })

    assert response.status_code == 201
    assert response.json()["name"] == f"Test_category_{unique_id}"
    assert response.json()["parent_id"] == 6


# TEST GET CATEGORIES
async def test_get_categories(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password" : "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    response = await client.get(prefix_category, 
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

    category_response = await client.get(prefix_category, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert category_response.status_code == 200

    category = category_response.json()
    category_id = category[2]["id"]

    response = await client.get(f"{prefix_category}/{category_id}",
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200
    assert response.json()["id"] == category_id


# TEST UPDATE CATEGORY
async def test_update_category_id(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password" : "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    category_response = await client.get(prefix_category, 
                                         headers={
                                             "Authorization" : f"Bearer {access_token}"
                                         })

    assert category_response.status_code == 200

    category = category_response.json()
    category_id = category[2]["id"]

    response = await client.patch(f"{prefix_category}/{category_id}", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  }, json={
                                      "name" : "RAM",
                                      "slug" : "ram",
                                      "description" : "Bộ nhớ tạm thời"
                                  })

    assert response.status_code == 200
    assert response.json()["id"] == category_id
    assert response.json()["name"] == "RAM"
    assert response.json()["slug"] == "ram"
    assert response.json()["description"] == "Bộ nhớ tạm thời"


# TEST UPDATE CATEGORY STATUS
async def test_update_category_status(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    category_response = await client.get(prefix_category, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert category_response.status_code == 200

    category = category_response.json()
    category_id = category[2]["id"]

    response = await client.patch(f"{prefix_category}/{category_id}/status", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  },
                                  json={
                                      "is_active" : False
                                  })

    assert response.status_code == 200
    assert response.json()["id"] == category_id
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

    category_response = await client.get(prefix_category, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert category_response.status_code == 200

    category = category_response.json()
    category_id = category[2]["id"]

    response = await client.delete(f"{prefix_category}/{category_id}", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  })

    assert response.status_code == 200
    assert response.json()["message"] == "Category deleted successfully"
