"""Shared helpers for the API tests."""
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from accounts.tokens import issue_access_token
from students.models import Student


class ApiTestCase(APITestCase):
    """Every test starts with an empty database plus one ADMIN and one USER account.

    Django wraps each test in a transaction and rolls it back afterwards, so tests
    never see each other's data.
    """

    @classmethod
    def setUpTestData(cls):  # runs once per class - faster than setUp() for read-only fixtures
        User = get_user_model()
        cls.admin = User.objects.create_user("admin", password="admin12345", is_staff=True)
        cls.user = User.objects.create_user("student", password="student12345")

    def login_as(self, user):
        """Send `Authorization: Bearer <token>` on every following request."""
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {issue_access_token(user)}")

    def logout(self):
        self.client.credentials()

    @staticmethod
    def student_payload(**overrides):
        payload = {
            "firstName": "Ayesha",
            "lastName": "Khan",
            "email": "ayesha@example.org",
            "dateOfBirth": "2010-03-14",
            "grade": 9,
        }
        payload.update(overrides)
        return payload

    @staticmethod
    def make_student(n: int, **overrides) -> Student:
        fields = {
            "first_name": f"First{n}",
            "last_name": f"Last{n:02d}",
            "email": f"student{n}@example.org",
            "date_of_birth": "2011-01-01",
            "grade": 5,
        }
        fields.update(overrides)
        return Student.objects.create(**fields)

    def assertErrorBody(self, response, status_code: int, path: str):
        """Check the contract's error shape: {status, error, message, path[, fieldErrors]}."""
        self.assertEqual(response.status_code, status_code, response.content)
        body = response.json()
        self.assertEqual(body["status"], status_code)
        self.assertIsInstance(body["error"], str)
        self.assertIsInstance(body["message"], str)
        self.assertEqual(body["path"], path)
        return body
