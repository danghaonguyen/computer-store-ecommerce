
prefix_login = "/auth/login"
prefix_product = "/admin/products"
account = {
    "email" : "haonguyen@gmail.com",
    "password" : "password2503"
}

# TEST ADD PRODUCT ATTRIBUTES
async def test_add_product_attribute(client):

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

    product_attribute = await client.post(f"{prefix_product}/{product_id}/attributes", 
                                          headers={
                                              "Authorization" : f"Bearer {access_token}"
                                          }, 
                                          json={
                                              "attribute_name" : "Socket 4GA",
                                              "attribute_value" : "BIOS System v1"
                                          })

    assert product_attribute.status_code == 201
    assert product_attribute.json()["attribute_name"] == "Socket 4GA"



# TEST GET PRODUCT ATTRIBUTE
async def test_get_product_attribute(client):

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

    product_attribute = await client.get(f"{prefix_product}/{product_id}/attributes", 
                                          headers={
                                              "Authorization" : f"Bearer {access_token}"
                                          })

    assert product_attribute.status_code == 200

    data = product_attribute.json()

    assert isinstance(data, list)
    assert len(data) > 0
    assert data[0]["product_id"] == product_id


# TEST GET PRODUCT ATTRIBUTE BY ID
async def test_get_product_attribute_id(client):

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

    attribute_response = await client.get(f"{prefix_product}/{product_id}/attributes", 
                                          headers={
                                              "Authorization" : f"Bearer {access_token}"
                                          })

    assert attribute_response.status_code == 200

    attributes = attribute_response.json()
    attribute_id = attributes[0]["id"]

    product_attribute = await client.get(f"{prefix_product}/{product_id}/attributes/{attribute_id}", 
                                         headers={
                                             "Authorization" : f"Bearer {access_token}"
                                         })

    assert product_attribute.status_code == 200
    assert product_attribute.json()["id"] == attribute_id


# TEST UPDATE PRODUCT ATTRIBUTE BY ID
async def test_update_product_attribute(client):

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

    attribute_response = await client.get(f"{prefix_product}/{product_id}/attributes", 
                                          headers={
                                              "Authorization" : f"Bearer {access_token}"
                                          })

    assert attribute_response.status_code == 200

    attributes = attribute_response.json()
    attribute_id = attributes[0]["id"]

    product_attribute = await client.patch(f"{prefix_product}/{product_id}/attributes/{attribute_id}", 
                                         headers={
                                             "Authorization" : f"Bearer {access_token}"
                                         }, 
                                         json={
                                             "attribute_name" : "BIOS System-test",
                                             "attribute_value": "SG7100"
                                         })

    assert product_attribute.status_code == 200
    assert product_attribute.json()["id"] == attribute_id
    assert product_attribute.json()["attribute_value"] == "SG7100"


# TEST DELETE PRODUCT ATTRIBUTE
async def test_delete_product_attribute(client):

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

    attribute_response = await client.get(f"{prefix_product}/{product_id}/attributes", 
                                          headers={
                                              "Authorization" : f"Bearer {access_token}"
                                          })

    assert attribute_response.status_code == 200

    attributes = attribute_response.json()
    attribute_id = attributes[0]["id"]

    product_attribute = await client.delete(f"{prefix_product}/{product_id}/attributes/{attribute_id}", 
                                         headers={
                                             "Authorization" : f"Bearer {access_token}"
                                         })

    assert product_attribute.status_code == 200
    assert product_attribute.json()["message"] == "Product attribute deleted successfully"