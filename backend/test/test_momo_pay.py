
from app.core.config import settings
import pytest
import httpx


# HELPER: MOMO CALLBACK DATA
def momo_callback_data(
    order_id="TRANSACTION_CODE_PENDING",
    amount=17500000,
    result_code=0
):
    return {
        "partnerCode": settings.momo_partner_code,
        "orderId": order_id,
        "requestId": "REQUEST_TEST_001",
        "amount": amount,
        "orderInfo": "Payment for test order",
        "orderType": "momo_wallet",
        "transId": 123456789,
        "resultCode": result_code,
        "message": "Successful.",
        "payType": "qr",
        "responseTime": 1796460000000,
        "extraData": "",
        "signature": "VALID_SIGNATURE"
    }


# TEST MOMO IPN INVALID SIGNATURE
async def test_momo_ipn_invalid_signature(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: False
    )

    response = await client.post(
        "/payments/momo/ipn",
        json=momo_callback_data()
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid MoMo signature"


# TEST MOMO IPN INVALID PARTNER CODE
async def test_momo_ipn_invalid_partner_code(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    callback_data = momo_callback_data()
    callback_data["partnerCode"] = "INVALID_PARTNER"

    response = await client.post(
        "/payments/momo/ipn",
        json=callback_data
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid partner code"


# TEST MOMO IPN MISSING ORDER ID
async def test_momo_ipn_missing_order_id(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    callback_data = momo_callback_data()
    callback_data.pop("orderId")

    response = await client.post(
        "/payments/momo/ipn",
        json=callback_data
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Missing order ID"


# TEST MOMO IPN TRANSACTION NOT FOUND
async def test_momo_ipn_transaction_not_found(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    response = await client.post(
        "/payments/momo/ipn",
        json=momo_callback_data(
            order_id="NON_EXISTENT_TRANSACTION"
        )
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Payment transaction not found"


# TEST MOMO IPN AMOUNT MISMATCH
async def test_momo_ipn_amount_mismatch(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    response = await client.post(
        "/payments/momo/ipn",
        json=momo_callback_data(
            order_id="261123_10_b4d409e5",
            amount=1
        )
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Payment amount mismatch"


# TEST MOMO IPN DUPLICATE SUCCESS
async def test_momo_ipn_duplicate_success(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    response = await client.post(
        "/payments/momo/ipn",
        json=momo_callback_data(
            order_id="261203_24_dcd06742",
            amount=17500000,
            result_code=0
        )
    )

    assert response.status_code == 204
    assert response.content == b""


# TEST MOMO IPN TRANSACTION ALREADY FAILED
async def test_momo_ipn_transaction_already_failed(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    response = await client.post(
        "/payments/momo/ipn",
        json=momo_callback_data(
            order_id="261123_10_b4d409e5",
            amount=17500000,
            result_code=0
        )
    )

    assert response.status_code == 204
    assert response.content == b""



# TEST MOMO IPN INVALID AMOUNT
async def test_momo_ipn_invalid_amount(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    response = await client.post(
        "/payments/momo/ipn",
        json=momo_callback_data(
            order_id="261123_10_b4d409e5",
            amount=1
        )
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Payment amount mismatch"


# TEST MOMO IPN SUCCESS
async def test_momo_ipn_success(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    response = await client.post(
        "/payments/momo/ipn",
        json=momo_callback_data(
            order_id="261205_28_1b7fcef3",
            amount=3500000,
            result_code=0
        )
    )

    assert response.status_code == 204


# TEST MOMO IPN AUTHORIZED
async def test_momo_ipn_authorized(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    response = await client.post(
        "/payments/momo/ipn",
        json=momo_callback_data(
            order_id="261205_29_6b2af5da",
            amount=3500000,
            result_code=9000
        )
    )

    assert response.status_code == 204


# TEST MOMO IPN PAYMENT FAILED
async def test_momo_ipn_payment_failed(client, monkeypatch):

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.verify_ipn",
        lambda self, data: True
    )

    response = await client.post(
        "/payments/momo/ipn",
        json=momo_callback_data(
            order_id="261205_30_4c5bf641",
            amount=3500000,
            result_code=1006
        )
    )

    assert response.status_code == 204


# HELPER: MOCK MOMO CREATE ORDER
async def mock_momo_create_order(self, amount, **kwargs):
    return {
        "resultCode": 0,
        "message": "Successful.",
        "payUrl": "https://example.com/payment"
    }


# TEST CREATE PAYMENT RETRY SUCCESS
async def test_create_payment_retry_success(client, monkeypatch):

    # LOGIN CUSTOMER
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)

    assert login.status_code == 200

    access_token = login.json()["access_token"]

    headers = {
        "Authorization": f"Bearer {access_token}"
    }

    # MOCK MOMO CREATE ORDER
    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.create_order",
        mock_momo_create_order
    )

    # CREATE PAYMENT
    response = await client.post(
        "/payments/orders/30",
        headers=headers
    )
    print("STATUS:", response.status_code)
    print("RESPONSE:", response.json())

    assert response.status_code == 201

    data = response.json()
    print("RESPONSE JSON:", data)

    assert data["payment_id"] == 7
    assert data["payment_status"] == "PENDING"
    assert data["amount"] == "3500000.00"
    assert data["payment_url"] == "https://example.com/payment"
    assert data["transaction_id"] > 0


# TEST CREATE PAYMENT ALREADY PENDING
async def test_create_payment_already_pending(client):

    # LOGIN CUSTOMER
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)

    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    # CREATE PAYMENT
    response = await client.post(
        "/payments/orders/30",
        headers=headers
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Payment already exists or is being processed"



# TEST CREATE PAYMENT - ORDER NOT FOUND
async def test_create_payment_order_not_found(client):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    response = await client.post(
        "/payments/orders/999999",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


# TEST CREATE PAYMENT - ORDER NOT PENDING
async def test_create_payment_order_not_pending(client):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    response = await client.post(
        "/payments/orders/28",
        headers=headers
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Only pending orders can be paid"



# TEST CHECK PAYMENT STATUS - TRANSACTION NOT FOUND
async def test_check_payment_status_transaction_not_found(client):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    response = await client.get(
        "/payments/transactions/999999/status",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Payment transaction not found"


# TEST CHECK PAYMENT STATUS - ALREADY SUCCESS
async def test_check_payment_status_already_success(client, monkeypatch):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    async def mock_get_payment_status(self, order_id):
        raise AssertionError("MoMo Query API should not be called")

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.get_payment_status",
        mock_get_payment_status
    )

    response = await client.get(
        "/payments/transactions/5/status",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["payment_status"] == "SUCCESS"


# TEST CHECK PAYMENT STATUS - ALREADY FAILED
async def test_check_payment_status_already_failed(client, monkeypatch):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    async def mock_get_payment_status(self, order_id):
        raise AssertionError("MoMo Query API should not be called")

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.get_payment_status",
        mock_get_payment_status
    )

    response = await client.get(
        "/payments/transactions/7/status",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["transactions"][0]["transaction_status"] == "FAILED"


# TEST CHECK PAYMENT STATUS - KEEP PENDING
@pytest.mark.parametrize("result_code", [7000, 7002, 9000])
async def test_check_payment_status_keep_pending(
    client, monkeypatch, result_code
):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    async def mock_get_payment_status(self, order_id):
        return {
            "resultCode": result_code,
            "message": "Payment is pending"
        }

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.get_payment_status",
        mock_get_payment_status
    )

    response = await client.get(
        "/payments/transactions/6/status",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()
    assert data["payment_status"] == "PENDING"

    transaction = next(
        item for item in data["transactions"]
        if item["id"] == 6
    )
    assert transaction["transaction_status"] == "PENDING"


# TEST CHECK PAYMENT STATUS - UNKNOWN RESULT CODE
async def test_check_payment_status_unknown_result_code(
    client, monkeypatch
):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    async def mock_get_payment_status(self, order_id):
        return {
            "resultCode": 1006,
            "message": "Payment failed"
        }

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.get_payment_status",
        mock_get_payment_status
    )

    response = await client.get(
        "/payments/transactions/24/status",
        headers=headers
    )

    assert response.status_code == 502
    assert response.json()["detail"] == "Payment failed"


# TEST CHECK PAYMENT STATUS - CONNECTION ERROR
async def test_check_payment_status_connection_error(
    client, monkeypatch
):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    async def mock_get_payment_status(self, order_id):
        raise httpx.ConnectError("Connection failed")

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.get_payment_status",
        mock_get_payment_status
    )

    response = await client.get(
        "/payments/transactions/24/status",
        headers=headers
    )

    assert response.status_code == 502
    assert response.json()["detail"] == "Cannot connect to MoMo"



# TEST CHECK PAYMENT STATUS - QUERY SUCCESS
async def test_check_payment_status_query_success(
    client, monkeypatch
):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    async def mock_get_payment_status(self, order_id):
        return {
            "resultCode": 0,
            "message": "Successful."
        }

    monkeypatch.setattr(
        "app.services.momo_service.MoMoService.get_payment_status",
        mock_get_payment_status
    )

    response = await client.get(
        "/payments/transactions/24/status",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()
    assert data["payment_status"] == "SUCCESS"
    assert data["paid_at"] is not None

    transaction = next(
        item for item in data["transactions"]
        if item["id"] == 24
    )
    assert transaction["transaction_status"] == "SUCCESS"
    assert data["order"]["status"] == "PROCESSING"



# TEST CREATE PAYMENT - ORDER BELONGS TO ANOTHER CUSTOMER
async def test_create_payment_order_belongs_to_another_customer(client):
    account = {
        "email": "haonguyen@gmail.com",
        "password": "password2503"
    }

    login = await client.post("/auth/login", json=account)
    assert login.status_code == 200

    headers = {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }

    response = await client.post(
        "/payments/orders/10",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Order not found"


