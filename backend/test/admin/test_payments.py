prefix_login = "/auth/login"
prefix_payment = "/admin/payments"

account = {
    "email": "haonguyen@gmail.com",
    "password": "password2503"
}


# TEST ADMIN GET PAYMENTS
async def test_admin_get_payments(client):

    login = await client.post(
        prefix_login,
        json=account
    )

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.get(
        prefix_payment,
        headers=headers
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


# TEST ADMIN GET PAYMENT BY ID
async def test_admin_get_payment_by_id(client):

    login = await client.post(
        prefix_login,
        json=account
    )

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.get(
        f"{prefix_payment}/1",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["id"] == 1
    assert "transactions" in data
    assert isinstance(data["transactions"], list)


# TEST ADMIN GET PAYMENT NOT FOUND
async def test_admin_get_payment_not_found(client):

    login = await client.post(
        prefix_login,
        json=account
    )

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.get(
        f"{prefix_payment}/999999",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Payment not found"


# TEST ADMIN FILTER PAYMENT STATUS
async def test_admin_filter_payment_status(client):

    login = await client.post(
        prefix_login,
        json=account
    )

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.get(
        f"{prefix_payment}?payment_status=SUCCESS",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, list)

    for payment in data:
        assert payment["payment_status"] == "SUCCESS"