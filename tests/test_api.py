
def test_home(client):
    response = client.get("/")
    assert response.status_code == 200


def test_register_user(client):
    response = client.post(
        "/users/register",
        json={
            "username": "testuser",
            "email": "test@example.com",
            "password": "Test@12345"
        }
    )

    assert response.status_code == 200
    assert response.json()["username"] == "testuser"


def test_login_user(client):
    client.post(
        "/users/register",
        json={
            "username": "testuser",
            "email": "test@example.com",
            "password": "Test@12345"
        }
    )

    response = client.post(
        "/users/login",
        data={
            "username": "testuser",
            "password": "Test@12345"
        }
    )

    assert response.status_code == 200
    assert "access_token" in response.json()


def test_tasks_require_authentication(client):
    response = client.get("/tasks/")
    assert response.status_code == 401


def get_auth_headers(client, username, email):
    client.post(
        "/users/register",
        json={
            "username": username,
            "email": email,
            "password": "Test@12345"
        }
    )

    response = client.post(
        "/users/login",
        data={
            "username": username,
            "password": "Test@12345"
        }
    )

    token = response.json()["access_token"]

    return {"Authorization": f"Bearer {token}"}


def test_create_task(client):
    headers = get_auth_headers(
        client, "rahul", "rahul@example.com"
    )

    response = client.post(
        "/tasks/",
        json={
            "title": "Learn FastAPI",
            "description": "Complete FastAPI tutorials",
            "priority": "High",
            "status": "Pending"
        },
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Learn FastAPI"


def test_get_all_tasks(client):
    headers = get_auth_headers(
        client, "rahul", "rahul@example.com"
    )

    client.post(
        "/tasks/",
        json={
            "title": "Learn Python",
            "description": "Python practice",
            "priority": "Medium",
            "status": "Pending"
        },
        headers=headers
    )

    response = client.get("/tasks/", headers=headers)

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_get_task_by_id(client):
    headers = get_auth_headers(
        client, "rahul", "rahul@example.com"
    )

    created = client.post(
        "/tasks/",
        json={
            "title": "Learn Django",
            "description": "Django practice",
            "priority": "High",
            "status": "Pending"
        },
        headers=headers
    )

    task_id = created.json()["id"]

    response = client.get(
        f"/tasks/{task_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Learn Django"


def test_update_task(client):
    headers = get_auth_headers(
        client, "rahul", "rahul@example.com"
    )

    created = client.post(
        "/tasks/",
        json={
            "title": "Learn Python",
            "description": "Python basics",
            "priority": "Medium",
            "status": "Pending"
        },
        headers=headers
    )

    task_id = created.json()["id"]

    response = client.put(
        f"/tasks/{task_id}",
        json={
            "title": "Learn Advanced Python",
            "description": "Advanced Python concepts",
            "priority": "High",
            "status": "In Progress"
        },
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Learn Advanced Python"


def test_delete_task(client):
    headers = get_auth_headers(
        client, "rahul", "rahul@example.com"
    )

    created = client.post(
        "/tasks/",
        json={
            "title": "Delete this task",
            "description": "Testing delete",
            "priority": "Low",
            "status": "Pending"
        },
        headers=headers
    )

    task_id = created.json()["id"]

    response = client.delete(
        f"/tasks/{task_id}",
        headers=headers
    )

    assert response.status_code in (200, 204)

    get_response = client.get(
        f"/tasks/{task_id}",
        headers=headers
    )

    assert get_response.status_code == 404


def test_user_cannot_access_another_users_task(client):
    headers1 = get_auth_headers(
        client, "rahul", "rahul@example.com"
    )

    headers2 = get_auth_headers(
        client, "aman", "aman@example.com"
    )

    created = client.post(
        "/tasks/",
        json={
            "title": "Rahul's private task",
            "description": "Private task",
            "priority": "High",
            "status": "Pending"
        },
        headers=headers1
    )

    task_id = created.json()["id"]

    response = client.get(
        f"/tasks/{task_id}",
        headers=headers2
    )

    assert response.status_code == 404


