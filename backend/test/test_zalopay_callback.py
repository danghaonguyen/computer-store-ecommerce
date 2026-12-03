# TEST ZALOPAY CALLBACK INVALID MAC
async def test_zalopay_callback_invalid_mac(client):

    response = await client.post(
        "/payments/callback",
        json={
            "data": "{}",
            "mac": "INVALID_MAC",
            "type": 1
        }
    )

    assert response.status_code == 200
    assert response.json()["return_code"] == 2
    assert response.json()["return_message"] == "Invalid MAC"


# TEST ZALOPAY CALLBACK INVALID TYPE
async def test_zalopay_callback_invalid_type(client, monkeypatch):

    monkeypatch.setattr(
        "app.router.zalo_callback.ZaloPayService.verify_callback",
        lambda self, data: {"app_id": 2553}
    )

    response = await client.post(
        "/payments/callback",
        json={
            "data": "{}",
            "mac": "VALID_MAC",
            "type": 2
        }
    )

    assert response.status_code == 200
    assert response.json()["return_code"] == 2
    assert response.json()["return_message"] == "Invalid callback type"


# TEST ZALOPAY CALLBACK INVALID APP ID
async def test_zalopay_callback_invalid_app_id(client, monkeypatch):

    monkeypatch.setattr(
        "app.router.zalo_callback.ZaloPayService.verify_callback",
        lambda self, data: {"app_id": 999999}
    )

    response = await client.post(
        "/payments/callback",
        json={
            "data": "{}",
            "mac": "VALID_MAC",
            "type": 1
        }
    )

    assert response.status_code == 200
    assert response.json()["return_code"] == 2
    assert response.json()["return_message"] == "Invalid app ID"

# TEST ZALOPAY CALLBACK MISSING TRANSACTION ID
async def test_zalopay_callback_missing_transaction_id(client, monkeypatch):

    monkeypatch.setattr(
        "app.router.zalo_callback.ZaloPayService.verify_callback",
        lambda self, data: {
            "app_id": self.app_id
        }
    )

    response = await client.post(
        "/payments/callback",
        json={
            "data": "{}",
            "mac": "VALID_MAC",
            "type": 1
        }
    )

    assert response.status_code == 200
    assert response.json()["return_code"] == 2
    assert response.json()["return_message"] == "Missing transaction ID"


# TEST ZALOPAY CALLBACK TRANSACTION NOT FOUND
async def test_zalopay_callback_transaction_not_found(client, monkeypatch):

    monkeypatch.setattr(
        "app.router.zalo_callback.ZaloPayService.verify_callback",
        lambda self, data: {
            "app_id": self.app_id,
            "app_trans_id": "NON_EXISTENT_TRANSACTION"
        }
    )

    response = await client.post(
        "/payments/callback",
        json={
            "data": "{}",
            "mac": "VALID_MAC",
            "type": 1
        }
    )

    assert response.status_code == 200
    assert response.json()["return_code"] == 0
    assert response.json()["return_message"] == "Transaction not found"


# TEST ZALOPAY CALLBACK AMOUNT MISMATCH
async def test_zalopay_callback_amount_mismatch(client, monkeypatch):

    monkeypatch.setattr(
        "app.router.zalo_callback.ZaloPayService.verify_callback",
        lambda self, data: {
            "app_id": self.app_id,
            "app_trans_id": "261123_10_b4d409e5",
            "amount": 1
        }
    )

    response = await client.post(
        "/payments/callback",
        json={
            "data": "{}",
            "mac": "VALID_MAC",
            "type": 1
        }
    )

    assert response.status_code == 200
    assert response.json()["return_code"] == 2
    assert response.json()["return_message"] == "Amount mismatch"


# TEST ZALOPAY CALLBACK DUPLICATE SUCCESS
async def test_zalopay_callback_duplicate_success(client, monkeypatch):

    monkeypatch.setattr(
        "app.router.zalo_callback.ZaloPayService.verify_callback",
        lambda self, data: {
            "app_id": self.app_id,
            "app_trans_id": "261203_24_dcd06742",
            "amount": "17500000"
        }
    )

    response = await client.post(
        "/payments/callback",
        json={
            "data": "{}",
            "mac": "VALID_MAC",
            "type": 1
        }
    )

    print(response.json())

    assert response.status_code == 200
    assert response.json()["return_code"] == 1
    assert response.json()["return_message"] == "success"


# TEST ZALOPAY CALLBACK TRANSACTION ALREADY FAILED
async def test_zalopay_callback_transaction_already_failed(client, monkeypatch):

    monkeypatch.setattr(
        "app.router.zalo_callback.ZaloPayService.verify_callback",
        lambda self, data: {
            "app_id": self.app_id,
            "app_trans_id": "261123_10_b4d409e5",
            "amount": "17500000"
        }
    )

    response = await client.post(
        "/payments/callback",
        json={
            "data": "{}",
            "mac": "VALID_MAC",
            "type": 1
        }
    )

    assert response.status_code == 200
    assert response.json()["return_code"] == 2
    assert response.json()["return_message"] == "Transaction already failed"