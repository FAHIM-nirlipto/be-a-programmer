"""Tests for /api/students - auth, CRUD, validation, conflicts, paging, search and sorting."""
from datetime import date, timedelta

from students.models import Student

from .base import ApiTestCase

URL = "/api/students"


def detail_url(pk):
    return f"{URL}/{pk}"


class AuthorizationTests(ApiTestCase):
    def test_list_without_token_is_401_with_error_body(self):
        response = self.client.get(URL)
        body = self.assertErrorBody(response, 401, URL)
        self.assertEqual(body["error"], "Unauthorized")
        self.assertNotIn("fieldErrors", body)

    def test_invalid_token_is_401(self):
        self.client.credentials(HTTP_AUTHORIZATION="Bearer not-a-real-token")
        self.assertErrorBody(self.client.get(URL), 401, URL)

    def test_user_role_can_read(self):
        self.login_as(self.user)
        self.assertEqual(self.client.get(URL).status_code, 200)

    def test_user_role_cannot_create(self):
        self.login_as(self.user)
        body = self.assertErrorBody(self.client.post(URL, self.student_payload()), 403, URL)
        self.assertEqual(body["error"], "Forbidden")
        self.assertEqual(Student.objects.count(), 0)

    def test_user_role_cannot_update_or_delete(self):
        student = self.make_student(1)
        self.login_as(self.user)
        self.assertEqual(self.client.put(detail_url(student.id), self.student_payload()).status_code, 403)
        self.assertEqual(self.client.delete(detail_url(student.id)).status_code, 403)
        self.assertTrue(Student.objects.filter(pk=student.id).exists())


class CrudTests(ApiTestCase):
    def setUp(self):
        self.login_as(self.admin)

    def test_create_returns_201_and_camel_case_body(self):
        response = self.client.post(URL, self.student_payload())
        self.assertEqual(response.status_code, 201, response.content)
        body = response.json()
        self.assertEqual(
            set(body), {"id", "firstName", "lastName", "email", "dateOfBirth", "grade", "createdAt"}
        )
        self.assertEqual(body["firstName"], "Ayesha")
        self.assertEqual(body["dateOfBirth"], "2010-03-14")
        self.assertRegex(body["createdAt"], r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$")
        self.assertTrue(Student.objects.filter(email="ayesha@example.org").exists())

    def test_retrieve_existing_student(self):
        student = self.make_student(1)
        response = self.client.get(detail_url(student.id))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["email"], "student1@example.org")

    def test_retrieve_missing_student_is_404(self):
        body = self.assertErrorBody(self.client.get(detail_url(999)), 404, detail_url(999))
        self.assertEqual(body["error"], "Not Found")

    def test_put_replaces_all_fields(self):
        student = self.make_student(1)
        payload = self.student_payload(firstName="Updated", email="student1@example.org", grade=12)
        response = self.client.put(detail_url(student.id), payload)
        self.assertEqual(response.status_code, 200, response.content)
        student.refresh_from_db()
        self.assertEqual((student.first_name, student.grade), ("Updated", 12))

    def test_patch_is_not_allowed(self):
        student = self.make_student(1)
        self.assertEqual(self.client.patch(detail_url(student.id), {"grade": 3}).status_code, 405)

    def test_delete_returns_204_then_404(self):
        student = self.make_student(1)
        self.assertEqual(self.client.delete(detail_url(student.id)).status_code, 204)
        self.assertEqual(self.client.get(detail_url(student.id)).status_code, 404)


class ValidationTests(ApiTestCase):
    def setUp(self):
        self.login_as(self.admin)

    def test_missing_required_fields(self):
        body = self.assertErrorBody(self.client.post(URL, {}), 400, URL)
        self.assertEqual(body["message"], "Validation failed")
        self.assertEqual(
            set(body["fieldErrors"]), {"firstName", "lastName", "email", "dateOfBirth", "grade"}
        )

    def test_invalid_email(self):
        body = self.assertErrorBody(self.client.post(URL, self.student_payload(email="not-an-email")), 400, URL)
        self.assertIn("email", body["fieldErrors"])

    def test_names_longer_than_50_chars(self):
        body = self.assertErrorBody(self.client.post(URL, self.student_payload(firstName="x" * 51)), 400, URL)
        self.assertIn("firstName", body["fieldErrors"])

    def test_grade_must_be_between_1_and_12(self):
        for bad_grade in (0, 13, -1):
            with self.subTest(grade=bad_grade):
                body = self.assertErrorBody(self.client.post(URL, self.student_payload(grade=bad_grade)), 400, URL)
                self.assertIn("grade", body["fieldErrors"])

    def test_date_of_birth_must_be_in_the_past(self):
        tomorrow = (date.today() + timedelta(days=1)).isoformat()
        body = self.assertErrorBody(self.client.post(URL, self.student_payload(dateOfBirth=tomorrow)), 400, URL)
        self.assertEqual(body["fieldErrors"]["dateOfBirth"], "must be a date in the past")


class DuplicateEmailTests(ApiTestCase):
    def setUp(self):
        self.login_as(self.admin)
        self.existing = self.make_student(1, email="taken@example.org")

    def test_create_with_existing_email_is_409(self):
        body = self.assertErrorBody(self.client.post(URL, self.student_payload(email="taken@example.org")), 409, URL)
        self.assertEqual(body["error"], "Conflict")

    def test_email_uniqueness_ignores_case(self):
        response = self.client.post(URL, self.student_payload(email="TAKEN@Example.org"))
        self.assertEqual(response.status_code, 409)

    def test_update_to_another_students_email_is_409(self):
        other = self.make_student(2)
        response = self.client.put(detail_url(other.id), self.student_payload(email="taken@example.org"))
        self.assertEqual(response.status_code, 409)

    def test_update_keeping_own_email_is_ok(self):
        response = self.client.put(detail_url(self.existing.id), self.student_payload(email="taken@example.org"))
        self.assertEqual(response.status_code, 200, response.content)


class PagingSearchSortTests(ApiTestCase):
    @classmethod
    def setUpTestData(cls):
        super().setUpTestData()
        for n in range(1, 26):  # 25 students
            cls.make_student(n)

    def setUp(self):
        self.login_as(self.user)

    def test_default_page_shape(self):
        body = self.client.get(URL).json()
        self.assertEqual(set(body), {"content", "page", "size", "totalElements", "totalPages"})
        self.assertEqual((body["page"], body["size"], body["totalElements"], body["totalPages"]), (0, 20, 25, 2))
        self.assertEqual(len(body["content"]), 20)

    def test_last_page_has_the_remainder(self):
        body = self.client.get(URL, {"page": 2, "size": 10}).json()
        self.assertEqual((body["page"], body["size"], body["totalPages"]), (2, 10, 3))
        self.assertEqual(len(body["content"]), 5)

    def test_page_past_the_end_is_empty(self):
        body = self.client.get(URL, {"page": 99}).json()
        self.assertEqual(body["content"], [])
        self.assertEqual(body["totalElements"], 25)

    def test_invalid_page_parameter_is_400(self):
        body = self.assertErrorBody(self.client.get(URL, {"page": -1}), 400, URL)
        self.assertIn("page", body["fieldErrors"])

    def test_search_is_case_insensitive_on_name_and_email(self):
        self.make_student(100, first_name="Ayesha", last_name="Khan", email="ak@example.org")
        self.make_student(101, first_name="Zed", last_name="Okhanov", email="zed@example.org")
        self.make_student(102, first_name="Mia", last_name="Lee", email="mia.KHAN@example.org")
        body = self.client.get(URL, {"search": "KHA"}).json()
        self.assertEqual(body["totalElements"], 3)

    def test_sort_by_last_name_descending(self):
        body = self.client.get(URL, {"sort": "lastName,desc", "size": 3}).json()
        self.assertEqual([s["lastName"] for s in body["content"]], ["Last25", "Last24", "Last23"])

    def test_unknown_sort_field_is_400(self):
        body = self.assertErrorBody(self.client.get(URL, {"sort": "password,asc"}), 400, URL)
        self.assertIn("sort", body["fieldErrors"])
