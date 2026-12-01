
prefix_login = "/auth/login"
prefix_wishlist = "/wishlist"
account = {
    "email" : "haonguyen@gmail.com",
    "password": "password2503"
}


# TEST GET WISHLIST
async def test_get_wishlist(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    response = await client.get(prefix_wishlist, 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200


# TEST ADD PRODUCT IN WISHLIST
async def test_add_product_in_wishlist(client):

    login = await client.post(prefix_login, json=account)
    
    assert login.status_code == 200
    
    access_token = login.json()["access_token"]


    response = await client.post(prefix_wishlist, 
                                 headers={
                                     "Authorization" : f"Bearer {access_token}"
                                 }, 
                                 json={
                                     "product_variant_id" : 3
                                 })

    assert response.status_code == 201


    assert response.json()["product_variant"]["id"] == 3


# TEST DELETE PRODUCT IN WISHLIST
async def test_delete_product_in_wishlist(client):

    login = await client.post(prefix_login, json=account)
    
    assert login.status_code == 200
    
    access_token = login.json()["access_token"]


    wishlist_response = await client.get(prefix_wishlist, 
                                 headers={
                                     "Authorization" : f"Bearer {access_token}"
                                 })

    wishlist = wishlist_response.json()
    wishlist_id = wishlist[0]["id"]

    response = await client.delete(f"{prefix_wishlist}/{wishlist_id}", 
                                     headers={
                                         "Authorization" : f"Bearer {access_token}"
                                     })

    assert response.status_code == 200


    assert response.json()["message"] == "Wishlist deleted successfully"