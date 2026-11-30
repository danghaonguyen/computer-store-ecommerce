

prefix_login = "auth/login"
prefix_cart = "/cart"
account = {
    "email" : "haonguyen@gmail.com",
    "password" : "password2503"
}

# TEST GET CARTS
async def test_get_carts(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]


    response = await client.get(prefix_cart, 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200



# TEST ADD CART ITEM IN CART
async def test_add_cart_item(client):

    login = await client.post(prefix_login, json=account)
    
    assert login.status_code == 200
    
    access_token = login.json()["access_token"]

    response = await client.post(f"{prefix_cart}/items", 
                                 headers={
                                     "Authorization" : f"Bearer {access_token}"
                                 }, 
                                 json={
                                     "product_variant_id" : 3,
                                     "quantity" : 5
                                 })

    assert response.status_code == 201

    assert response.json()["items"][0]["product_variant_id"] == 3

    
# TEST UPDATE QUANTITY CART ITEM IN CART
async def test_update_cart_item(client):

    login = await client.post(prefix_login, json=account)
        
    assert login.status_code == 200
        
    access_token = login.json()["access_token"]

    cart_response = await client.get(prefix_cart, 
                                     headers={
                                         "Authorization" : f"Bearer {access_token}"
                                     })

    assert cart_response.status_code == 200

    items = cart_response.json()["items"]
    item_id = items[0]["id"]

    response = await client.patch(f"{prefix_cart}/items/{item_id}", 
                                  headers={
                                      "Authorization" : f"Bearer {access_token}"
                                  }, 
                                  json={
                                      "quantity" : 10
                                  })

    assert response.status_code == 200

# TEST DELETE CART ITEM IN CART
async def test_delete_cart_item(client):

    login = await client.post(prefix_login, json=account)
            
    assert login.status_code == 200
            
    access_token = login.json()["access_token"]
    
    cart_response = await client.get(prefix_cart, 
                                         headers={
                                             "Authorization" : f"Bearer {access_token}"
                                         })
    
    assert cart_response.status_code == 200
    
    items = cart_response.json()["items"]
    item_id = items[0]["id"]

    response = await client.delete(f"{prefix_cart}/items/{item_id}", 
                                    headers={
                                        "Authorization" : f"Bearer {access_token}"
                                    })

    assert response.status_code == 200
    assert response.json()["message"] == "Cart item deleted successfully"
  