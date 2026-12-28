from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient
from server.main import app
from server.auth.auth import User, get_user_from_token

client = TestClient(app)


def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to the API"}


def test_posts_endpoints():
    # GET /posts/
    res = client.get("/posts/")
    assert res.status_code == 200
    assert res.json() == {"message": "게시글 목록 가져오기"}

    # POST /posts/
    res = client.post("/posts/?title=test&content=hello")
    assert res.status_code == 200
    assert res.json()["title"] == "test"

    # GET /posts/{id}
    res = client.get("/posts/123")
    assert res.status_code == 200
    assert "123" in res.json()["message"]


def test_protected_endpoints_require_auth():
    # Calling protected endpoints without Authorization header must fail
    res = client.get("/users/")
    assert res.status_code in (401, 403)

    res = client.get("/apps/")
    assert res.status_code in (401, 403)

    res = client.get("/users/12345")
    assert res.status_code in (401, 403)


def test_users_with_mock_auth():
    mock_user = User(
        id="user-123",
        sub="user-123",
        preferred_username="testuser",
        email="test@example.com",
        roles=["default-roles-master", "user"],
    )

    app.dependency_overrides[get_user_from_token] = lambda: mock_user
    try:
        # GET /users/
        res = client.get("/users/", headers={"Authorization": "Bearer mock-token"})
        assert res.status_code == 200
        users = res.json()
        assert len(users) == 1
        assert users[0]["preferred_username"] == "testuser"
        assert users[0]["roles"] == ["default-roles-master", "user"]

        # POST /users/
        res = client.post(
            "/users/?name=홍길동&email=hong@example.com",
            headers={"Authorization": "Bearer mock-token"},
        )
        assert res.status_code == 200
        assert res.json()["created_by"] == "testuser"
    finally:
        app.dependency_overrides.clear()


def test_read_user_self_fallback():
    mock_user = User(
        id="my-uuid",
        sub="my-uuid",
        preferred_username="myuser",
        email="myuser@example.com",
    )

    app.dependency_overrides[get_user_from_token] = lambda: mock_user
    try:
        # Keycloak Admin API가 403을 반환할 때 본인 정보는 안전하게 반환되어야 함
        with patch("requests.get") as mock_get:
            mock_response = MagicMock()
            mock_response.ok = False
            mock_response.status_code = 403
            mock_response.headers = {"content-type": "application/json"}
            mock_response.json.return_value = {"error": "Insufficient permissions"}
            mock_get.return_value = mock_response

            res = client.get(
                "/users/my-uuid", headers={"Authorization": "Bearer mock-token"}
            )
            assert res.status_code == 200
            data = res.json()
            assert data["username"] == "myuser"
            assert "attributes" in data
            assert data["attributes"]["company"] == ["my-home"]
    finally:
        app.dependency_overrides.clear()


def test_update_user_204_no_content():
    mock_user = User(id="user-1", sub="user-1", preferred_username="testuser")

    app.dependency_overrides[get_user_from_token] = lambda: mock_user
    try:
        with patch("requests.put") as mock_put:
            mock_response = MagicMock()
            mock_response.status_code = 204
            mock_response.ok = True
            mock_response.text = ""
            mock_put.return_value = mock_response

            res = client.put(
                "/users/user-1", headers={"Authorization": "Bearer mock-token"}
            )
            assert res.status_code == 200
            assert "업데이트" in res.json()["message"]
    finally:
        app.dependency_overrides.clear()


def test_read_apps_success():
    mock_user = User(id="user-1", sub="user-1", preferred_username="testuser")

    app.dependency_overrides[get_user_from_token] = lambda: mock_user
    try:
        with patch("requests.get") as mock_get:
            mock_response = MagicMock()
            mock_response.ok = True
            mock_response.status_code = 200
            mock_response.json.return_value = [
                {"clientId": "test-fe", "effectiveUrl": "http://localhost:3000/"}
            ]
            mock_get.return_value = mock_response

            res = client.get(
                "/apps/", headers={"Authorization": "Bearer mock-token"}
            )
            assert res.status_code == 200
            data = res.json()
            assert len(data) == 1
            assert data[0]["clientId"] == "test-fe"
    finally:
        app.dependency_overrides.clear()
