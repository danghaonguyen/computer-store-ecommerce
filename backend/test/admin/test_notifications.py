prefix_login = "/auth/login"
prefix_notification = "/admin/notifications"

account = {
    "email": "haonguyen@gmail.com",
    "password": "password2503"
}

# TEST ADMIN GET ALL NOTIFICATIONS
async def test_admin_get_all_notifications(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(prefix_notification, headers=headers)

    assert response.status_code == 200
    assert isinstance(response.json(), list)


# TEST ADMIN CREATE NOTIFICATION SUCCESS
async def test_admin_create_notification_success(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(
        prefix_notification,
        headers=headers,
        json={
            "user_id": 3,
            "title": "Test Notification",
            "message": "This is a test notification",
            "notification_type": "SYSTEM"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["user_id"] == 3
    assert data["title"] == "Test Notification"
    assert data["message"] == "This is a test notification"
    assert data["notification_type"] == "SYSTEM"
    assert data["is_read"] is False


# TEST ADMIN CREATE NOTIFICATION USER NOT FOUND
async def test_admin_create_notification_user_not_found(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(
        prefix_notification,
        headers=headers,
        json={
            "user_id": 999999,
            "title": "Test",
            "message": "Test message",
            "notification_type": "SYSTEM"
        }
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "User not found"


# TEST ADMIN CREATE NOTIFICATION INVALID DATA
async def test_admin_create_notification_invalid_data(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(
        prefix_notification,
        headers=headers,
        json={
            "user_id": 3,
            "title": "",
            "message": "Test message",
            "notification_type": "SYSTEM"
        }
    )

    assert response.status_code == 422


# TEST ADMIN CREATE NOTIFICATION MISSING FIELD
async def test_admin_create_notification_missing_field(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.post(
        prefix_notification,
        headers=headers,
        json={
            "user_id": 3,
            "title": "Test",
            "message": "Test message"
        }
    )

    assert response.status_code == 422


# TEST ADMIN DELETE NOFITICATION NOT FOUND
async def test_admin_delete_notification_not_found(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.delete(
        f"{prefix_notification}/999999",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Notification not found"


# TEST ADMIN DELETE NOTIFICATION SUCCESS
async def test_admin_delete_notification_success(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Tạo notification để xóa
    create_response = await client.post(
        prefix_notification,
        headers=headers,
        json={
            "user_id": 3,
            "title": "Notification To Delete",
            "message": "This notification will be deleted",
            "notification_type": "SYSTEM"
        }
    )

    assert create_response.status_code == 201

    notification_id = create_response.json()["id"]

    # Xóa notification
    response = await client.delete(
        f"{prefix_notification}/{notification_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Notification deleted successfully"