

prefix_login = "/auth/login"
prefix_product = "/admin/products"
account = {
    "email" : "haonguyen@gmail.com",
    "password" : "password2503"
}

# TEST ADD PRODUCT IMAGES
async def test_add_product_images(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200


    access_token = login.json()["access_token"]

    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]


    product_images = await client.post(f"{prefix_product}/{product_id}/images", 
                                      headers={
                                          "Authorization" : f"Bearer {access_token}"
                                      }, 
                                      json={
                                          "image_url" : "https://example.com/images/cpu-start.jpg",
                                          "alt_text" : "cpu_start",
                                          "is_primary" : True,
                                          "sort_order" : 1
                                      })

    assert product_images.status_code == 201
    assert product_images.json()["is_primary"] is True



# TEST GET PRODUCT IMAGES
async def test_get_product_images(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]

    product_images = await client.get(f"{prefix_product}/{product_id}/images", 
                                      headers={
                                          "Authorization" : f"Bearer {access_token}"
                                      })


    assert product_images.status_code == 200

    data = product_images.json()
    assert isinstance(data , list)
    assert len(data) > 0
    assert data[0]["product_id"] == product_id


# TEST GET PRODUCT IMAGE BY ID
async def test_get_product_image_id(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]

    images_response = await client.get(f"{prefix_product}/{product_id}/images", 
                                       headers={
                                           "Authorization" : f"Bearer {access_token}"
                                       })

    images = images_response.json()
    image_id = images[0]["id"]


    product_image = await client.get(f"{prefix_product}/{product_id}/images/{image_id}", 
                                     headers={
                                         "Authorization" : f"Bearer {access_token}"
                                     })

    assert product_image.status_code == 200
    assert product_image.json()["id"] == image_id


# TEST UPDATE PRODUCT IMAGE BY ID
async def test_update_product_image(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    product_response = await client.get(prefix_product, 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]

    images_response = await client.get(f"{prefix_product}/{product_id}/images", 
                                       headers={
                                           "Authorization" : f"Bearer {access_token}"
                                       })

    images = images_response.json()
    image_id = images[0]["id"]


    product_image = await client.patch(f"{prefix_product}/{product_id}/images/{image_id}", 
                                     headers={
                                         "Authorization" : f"Bearer {access_token}"
                                     }, 
                                     json={
                                        "image_url" : "https://example.com/images/cpu-left.jpg",
                                        "alt_text" : "cpu_left",
                                        "is_primary" : True,
                                        "sort_order" : 1
                                     })

    assert product_image.status_code == 200
    assert product_image.json()["is_primary"] is True


# TEST DELETE PRODUCT IMAGES BY ID
async def test_delete_product_image(client):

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

    images_response = await client.get(f"{prefix_product}/{product_id}/images", 
                                       headers={
                                           "Authorization" : f"Bearer {access_token}"
                                       })

    assert images_response.status_code == 200

    images = images_response.json()
    image_id = images[0]["id"]


    product_image = await client.delete(f"{prefix_product}/{product_id}/images/{image_id}", 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_image.status_code == 200
    assert product_image.json()["message"] == "Product image deleted successfully"

