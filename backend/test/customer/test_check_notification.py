prefix_login = "/auth/login"
prefix_notification = "/notifications"

account = {
    "email": "iyo_shinohara@gmail.com",
    "password": "password2503"
}

# TEST CUSTOMER GET ALL NOTIFICATIONS
async def test_customer_get_all_notifications(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.get(
        prefix_notification,
        headers=headers
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


# TEST CUSTOMER MARK NOTIFICATION AS READ NOT FOUND
async def test_customer_mark_notification_as_read_not_found(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch(
        f"{prefix_notification}/999999/read",
        headers=headers
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Notification not found"


# TEST CUSTOMER MARK NOTIFICATION AS READ SUCCESS
async def test_customer_mark_notification_as_read_success(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    notifications = await client.get(
        prefix_notification,
        headers=headers
    )

    unread = next(
        (item for item in notifications.json() if not item["is_read"]),
        None
    )

    assert unread is not None

    response = await client.patch(
        f"{prefix_notification}/{unread['id']}/read",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["is_read"] is True


# TEST CUSTOMER MARK NOTIFICATION ALREADY READ
async def test_customer_mark_notification_already_read(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    notifications = await client.get(
        prefix_notification,
        headers=headers
    )

    read_item = next(
        (item for item in notifications.json() if item["is_read"]),
        None
    )

    assert read_item is not None

    response = await client.patch(
        f"{prefix_notification}/{read_item['id']}/read",
        headers=headers
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Notification has already been read"


# TEST CUSTOMER MARK ALL NOTIFICATIONS AS READ 
async def test_customer_mark_all_notifications_as_read(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = await client.patch(
        f"{prefix_notification}/read-all",
        headers=headers
    )

    assert response.status_code == 200

# TEST CUSTOMER DELETE NOTIFICATION NOT FOUND
async def test_customer_delete_notification_not_found(client):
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


# TEST CUSTOMER DELETE NOTIFICATION SUCCESS
async def test_customer_delete_notification_success(client):
    login = await client.post(prefix_login, json=account)
    assert login.status_code == 200

    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    notifications = await client.get(
        prefix_notification,
        headers=headers
    )

    items = notifications.json()
    assert items, "No notification available to delete"

    notification_id = items[0]["id"]

    response = await client.delete(
        f"{prefix_notification}/{notification_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Notification deleted successfully"