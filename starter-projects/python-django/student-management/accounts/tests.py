"""Tests for /api/auth/register and /api/auth/login."""
import jwt
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase


class RegisterTests(APITestCase):
    URL = "/api/auth/register"

    def test_register_returns_201_with_id_and_username_only(self):
        response = self.client.post(self.URL, {"username": "newbie", "password": "longenough"})
        self.assertEqual(response.status_code, 201, response.content)
        body = response.json()
        self.assertEqual(set(body), {"id", "username"})
        user = get_user_model().objects.get(username="newbie")
        self.assertFalse(user.is_staff)  # self-registered users are never ADMIN
        self.assertNotEqual(user.password, "longenough")  # stored hashed

    def test_short_password_is_400(self):
        response = self.client.post(self.URL, {"username": "newbie", "password": "short"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("password", response.json()["fieldErrors"])

    def test_duplicate_username_is_409(self):
        get_user_model().objects.create_user("taken", password="whatever123")
        response = self.client.post(self.URL, {"username": "Taken", "password": "longenough"})
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()["path"], self.URL)


class LoginTests(APITestCase):
    URL = "/api/auth/login"

    @classmethod
    def setUpTestData(cls):
        get_user_model().objects.create_user("admin", password="admin12345", is_staff=True)

    def test_login_returns_bearer_token(self):
        response = self.client.post(self.URL, {"username": "admin", "password": "admin12345"})
        self.assertEqual(response.status_code, 200, response.content)
        body = response.json()
        self.assertEqual(body["tokenType"], "Bearer")
        self.assertEqual(body["expiresIn"], 3600)
        claims = jwt.decode(body["accessToken"], settings.SECRET_KEY, algorithms=["HS256"])
        self.assertEqual(claims["role"], "ADMIN")
        self.assertEqual(claims["roles"], ["ROLE_ADMIN"])

    def test_wrong_password_is_401(self):
        response = self.client.post(self.URL, {"username": "admin", "password": "wrong-password"})
        self.assertEqual(response.status_code, 401)
        body = response.json()
        self.assertEqual(body["message"], "Invalid username or password")
        self.assertEqual(body["error"], "Unauthorized")

    def test_token_from_login_opens_protected_endpoint(self):
        token = self.client.post(self.URL, {"username": "admin", "password": "admin12345"}).json()["accessToken"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(self.client.get("/api/students").status_code, 200)
