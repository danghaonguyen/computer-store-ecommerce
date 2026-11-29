from uuid import uuid4
from decimal import Decimal

prefix_login = "/auth/login"
prefix_product = "/admin/products"

# TEST CREATE PRODUCT
async def test_create_product(client):

    unique_id = uuid4().hex[:10]

    login_response = await client.post(prefix_login,
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    response = await client.post(prefix_product, 
                                 headers={
                                     "Authorization" : f"Bearer {access_token}"
                                 }, 
                                 json={
                                     "category_id": 7,
                                     "brand_id": 3,
                                     "name": f"Product_{unique_id}",
                                     "slug": f"product-{unique_id}",
                                     "description": "Product created for pytest",
                                     "base_price": 1000000
                                 })

    assert response.status_code == 201
    assert response.json()["category_id"] == 7
    assert response.json()["brand_id"] == 3
    assert response.json()["name"] == f"Product_{unique_id}"
    assert Decimal(response.json()["base_price"]) == Decimal("1000000")


# TEST GET PRODUCTS
async def test_get_products(client):

    login_response = await client.post(prefix_login,
                                           json={
                                               "email" : "haonguyen@gmail.com",
                                               "password": "password2503"
                                           })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    products_response = await client.get(prefix_product, 
                                         headers={
                                             "Authorization" : f"Bearer {access_token}"
                                         })

    assert products_response.status_code == 200

    data = products_response.json()

    assert isinstance(data, list)
    assert len(data) > 0


# TEST GET PRODUCT BY ID
async def test_get_product_id(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email": "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]

    response = await client.get(f"{prefix_product}/{product_id}", 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200
    assert response.json()["id"] == product_id


# TEST UPDATE PRODUCT
async def test_update_product_id(client):

    unique_id = uuid4().hex[:10]

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[2]["id"]

    response = await client.patch(f"{prefix_product}/{product_id}", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  },
                                  json={
                                      "name" : f"Model_YuuShinoda_{unique_id}",
                                      "slug" : f"model_yuushinoda_{unique_id}"
                                  })

    assert response.status_code == 200
    assert response.json()["id"] == product_id
    assert response.json()["name"] == f"Model_YuuShinoda_{unique_id}"


# TEST UPDATE PRODUCT STATUS
async def test_update_product_status(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[2]["id"]

    response = await client.patch(f"{prefix_product}/{product_id}/status", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  },
                                  json={
                                      "is_active" : False
                                  })

    assert response.status_code == 200
    assert response.json()["id"] == product_id
    assert response.json()["is_active"] is False


# TEST DELETE PRODUCT
async def test_delete_product(client):

    login_response = await client.post(prefix_login, 
                                       json={
                                           "email" : "haonguyen@gmail.com",
                                           "password": "password2503"
                                       })

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[4]["id"]

    response = await client.delete(f"{prefix_product}/{product_id}", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  })

    assert response.status_code == 200
    assert response.json()["message"] == "Product deleted successfully"
