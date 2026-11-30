from decimal import Decimal

prefix_login = "/auth/login"
prefix_product = "/admin/products"
account = {
    "email" : "haonguyen@gmail.com",
    "password" : "password2503"
}


# TEST ADD PRODUCT VARIANT
async def test_add_product_variant(client):

    login_response = await client.post(prefix_login, json=account)

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    # Get list products
    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    # Get product id
    products = product_response.json()
    product_id = products[0]["id"]

    # Add product variant
    product_variant = await client.post(f"{prefix_product}/{product_id}/variants", 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        }, 
                                        json={
                                            "product_id" : 6,
                                            "sku" : "CPU-I5-19400",
                                            "variant_name": "Intel Core i5-19400",
                                            "price": 7000000,
                                            "compare_at_price": 7500000
                                        })

    assert product_variant.status_code == 201
    assert product_variant.json()["product_id"] == product_id
    assert product_variant.json()["sku"] == "CPU-I5-19400"
    assert Decimal(product_variant.json()["price"]) == Decimal("7000000")
    assert Decimal(product_variant.json()["compare_at_price"]) == Decimal("7500000")


# TEST GET PRODUCT VARIANTS
async def test_get_product_variant(client):

    login_response = await client.post(prefix_login, json=account)

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    products_response = await client.get(prefix_product, 
                                         headers={
                                             "Authorization" : f"Bearer {access_token}"
                                         })

    assert products_response.status_code == 200

    products = products_response.json()
    product_id = products[1]["id"]

    response = await client.get(f"{prefix_product}/{product_id}/variants", 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, list)
    assert len(data) > 0
    assert data[0]["product_id"] == product_id


# TEST GET PRODUCT VARIANT BY ID
async def test_get_product_variant_id(client):

    login_response = await client.post(prefix_login, json=account)

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]

    # Get list products
    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]

    # Get list product variants of product id
    product_variant_response = await client.get(f"{prefix_product}/{product_id}/variants", 
                                       headers={
                                           "Authorization" : f"Bearer {access_token}"
                                       })

    assert product_variant_response.status_code == 200

    product_variants = product_variant_response.json()
    variant_id = product_variants[2]["id"]


    # Get variant id
    response = await client.get(f"{prefix_product}/{product_id}/variants/{variant_id}", 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200
    assert response.json()["id"] == variant_id


# TEST UPDATE PRODUCT VARIANT BY ID
async def test_update_product_variant_id(client):

    login_response = await client.post(prefix_login, json=account)

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]


    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]

    product_variant_response = await client.get(f"{prefix_product}/{product_id}/variants", 
                                                headers={
                                                    "Authorization" : f"Bearer {access_token}"
                                                })

    assert product_variant_response.status_code == 200

    variants = product_variant_response.json()
    variant_id = variants[2]["id"]

    response = await client.patch(f"{prefix_product}/{product_id}/variants/{variant_id}", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  }, 
                                  json={
                                      "sku" : "CPU-I5-22400",
                                      "variant_name" : "Intel Core i5-22400",
                                      "price" : 8000000
                                  })

    assert response.status_code == 200
    assert response.json()["id"] == variant_id
    assert response.json()["sku"] == "CPU-I5-22400"
    assert Decimal(response.json()["price"]) == Decimal("8000000")


# TEST UPDATE PRODUCT VARIANT STATUS
async def test_update_product_variant_status(client):

    login_response = await client.post(prefix_login, json=account)

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]


    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]

    product_variant_response = await client.get(f"{prefix_product}/{product_id}/variants", 
                                                headers={
                                                    "Authorization" : f"Bearer {access_token}"
                                                })

    assert product_variant_response.status_code == 200

    variants = product_variant_response.json()
    variant_id = variants[2]["id"]

    response = await client.patch(f"{prefix_product}/{product_id}/variants/{variant_id}/status", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  }, 
                                  json={
                                      "is_active" : False
                                  })

    assert response.status_code == 200
    assert response.json()["id"] == variant_id
    assert response.json()["is_active"] is False


# TEST DELETE PRODUCT VARIANT BY ID
async def test_delete_product_variant(client):

    login_response = await client.post(prefix_login, json=account)

    assert login_response.status_code == 200

    access_token = login_response.json()["access_token"]


    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]

    product_variant_response = await client.get(f"{prefix_product}/{product_id}/variants", 
                                                headers={
                                                    "Authorization" : f"Bearer {access_token}"
                                                })

    assert product_variant_response.status_code == 200

    variants = product_variant_response.json()
    variant_id = variants[3]["id"]

    response = await client.delete(f"{prefix_product}/{product_id}/variants/{variant_id}", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  })

    assert response.status_code == 200
    assert response.json()["message"] == "Product variant deleted successfully"

