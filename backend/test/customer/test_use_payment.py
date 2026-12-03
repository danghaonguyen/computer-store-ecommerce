from unittest.mock import AsyncMock
from decimal import Decimal

prefix_login = "/auth/login"
prefix_payment = "/payments"

account = {
    "email": "iyo_shinohara@gmail.com",
    "password": "password2503"
}


async def test_create_payment_success(client, monkeypatch):

    # Mock ZaloPay
    mock_create_order = AsyncMock(return_value={
        "returncode": 1,
        "orderurl": "https://example.com/payment",
        "qrcode": "FAKE_QR_CODE"
    })

    monkeypatch.setattr(
        "app.router.customer.use_payments.ZaloPayService.create_order",
        mock_create_order
    )

    # Login
    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    # Create payment
    response = await client.post(
        f"{prefix_payment}/orders/25",
        headers=headers
    )

    print(response.json())

    assert response.status_code == 201

    payment = response.json()

    assert payment["payment_status"] == "PENDING"
    assert Decimal(payment["amount"]) > 0
    assert payment["qr_code"] == "FAKE_QR_CODE"

    mock_create_order.assert_awaited_once()



# TEST ORDER NOT FOUND
async def test_create_payment_order_not_found(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_payment}/orders/999999",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


# TEST PAYMENT ALREADY EXISTS
async def test_create_payment_already_exists(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.post(
        f"{prefix_payment}/orders/24",
        headers=headers
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Payment already exists or is being processed"



# TEST PAYMENT TRANSACTION NOT FOUND
async def test_payment_transaction_not_found(client):

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.get(
        f"{prefix_payment}/transactions/999999/status",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Payment transaction not found"


# TEST CHECK PAYMENT STATUS PROCESSING
async def test_check_payment_status_processing(client, monkeypatch):

    mock_get_status = AsyncMock(
        return_value={
            "returncode": 3,
            "returnmessage": "Processing"
        }
    )

    monkeypatch.setattr(
        "app.router.customer.use_payments.ZaloPayService.get_payment_status",
        mock_get_status
    )

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.get(
        f"{prefix_payment}/transactions/4/status",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["payment_status"] == "PENDING"

    mock_get_status.assert_awaited_once()


# TEST CHECK PAYMENT STATUS SUCCESS
async def test_check_payment_status_success(client, monkeypatch):

    mock_get_status = AsyncMock(
        return_value={
            "returncode": 1,
            "returnmessage": "Success"
        }
    )

    monkeypatch.setattr(
        "app.router.customer.use_payments.ZaloPayService.get_payment_status",
        mock_get_status
    )

    login = await client.post(prefix_login, json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}

    response = await client.get(
        f"{prefix_payment}/transactions/4/status",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["payment_status"] == "SUCCESS"
    assert response.json()["paid_at"] is not None


