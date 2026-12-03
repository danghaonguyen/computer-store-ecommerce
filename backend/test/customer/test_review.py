
prefix_login = "/auth/login"
account = {
    "email" : "iyo_shinohara@gmail.com",
    "password": "password2503"
}

# TEST CREATE REVIEW
async def test_create_review(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]


    response = await client.post("/reviews", 
                                 headers={
                                     "Authorization" : f"Bearer {access_token}"
                                 }, 
                                 json={
                                     "product_id" : 6,
                                     "rating" : 5,
                                     "comment" : "sản phẩm chất lượng",
                                     "images": [{
                                         
                                                "image_url": "image_cpu_7474.jpg"

                                                }]
                                 })

    assert response.status_code == 201
    assert response.json()["product_id"] == 6


# TEST GET REVIEWS PRODUCT
async def test_get_reviews_product(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    
    product_response = await client.get("/catalog/products", 
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert product_response.status_code == 200

    products = product_response.json()
    product_id = products[0]["id"]

    response = await client.get(f"/product/{product_id}/reviews", 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                })

    assert response.status_code == 200
    assert response.json()[0]["product_id"] == product_id


# TEST GET REVIEWS ME
async def test_get_reviews_me(client):

    login = await client.post(prefix_login, json=account)
    
    assert login.status_code == 200
    
    access_token = login.json()["access_token"]
    
        
    response = await client.get("/reviews/me", 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                     })

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, list)
    assert len(data) > 0


# TEST UPDATE MY REVIEW
async def test_update_my_review(client):

    login = await client.post(prefix_login, json=account)
    
    assert login.status_code == 200
    
    access_token = login.json()["access_token"]

    reviews_response = await client.get("/reviews/me",
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert reviews_response.status_code == 200

    reviews = reviews_response.json()
    review_id = reviews[0]["id"]

    response = await client.put(f"/reviews/{review_id}", 
                                headers={
                                    "Authorization" : f"Bearer {access_token}"
                                }, 
                                json={
                                    "rating" : 1,
                                    "comment" : "Sản phẩm tệ, không hoạt động"
                                })


    assert response.status_code == 200
    assert response.json()["rating"] == 1
    assert response.json()["comment"] == "Sản phẩm tệ, không hoạt động"


# TEST DELETE MY REVIEW
async def test_delete_my_review(client):

    login = await client.post(prefix_login, json=account)
    
    assert login.status_code == 200
    
    access_token = login.json()["access_token"]

    reviews_response = await client.get("/reviews/me",
                                        headers={
                                            "Authorization" : f"Bearer {access_token}"
                                        })

    assert reviews_response.status_code == 200

    reviews = reviews_response.json()
    review_id = reviews[0]["id"]

    response = await client.delete(f"/reviews/{review_id}", 
                                   headers={
                                       "Authorization" : f"Bearer {access_token}"
                                   })

    assert response.status_code == 200
    assert response.json()["message"] == "Review deleted successfully"
    


