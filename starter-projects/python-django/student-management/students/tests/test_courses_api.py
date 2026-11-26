"""Tests for /api/courses and /api/students/{id}/enrollments."""
from io import StringIO

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import override_settings

from students.models import Course, Student

from .base import ApiTestCase


class CourseTests(ApiTestCase):
    def test_list_is_a_plain_array_not_a_page(self):
        Course.objects.create(code="CS101", title="Intro", credits=3)
        self.login_as(self.user)
        body = self.client.get("/api/courses").json()
        self.assertEqual(body, [{"id": body[0]["id"], "code": "CS101", "title": "Intro", "credits": 3}])

    def test_admin_creates_course_and_duplicate_code_is_409(self):
        self.login_as(self.admin)
        payload = {"code": "cs101", "title": "Intro", "credits": 3}
        first = self.client.post("/api/courses", payload)
        self.assertEqual(first.status_code, 201, first.content)
        self.assertEqual(first.json()["code"], "CS101")  # normalised to upper case
        self.assertErrorBody(self.client.post("/api/courses", payload), 409, "/api/courses")

    def test_user_role_cannot_create_course(self):
        self.login_as(self.user)
        response = self.client.post("/api/courses", {"code": "X1", "title": "X", "credits": 1})
        self.assertEqual(response.status_code, 403)


class EnrollmentTests(ApiTestCase):
    def setUp(self):
        self.student = self.make_student(1)
        self.course = Course.objects.create(code="CS101", title="Introduction to Programming", credits=3)
        self.url = f"/api/students/{self.student.id}/enrollments"

    def test_enroll_then_list(self):
        self.login_as(self.admin)
        response = self.client.post(self.url, {"courseId": self.course.id})
        self.assertEqual(response.status_code, 201, response.content)
        self.login_as(self.user)  # reading is allowed for USER
        rows = self.client.get(self.url).json()
        self.assertEqual(len(rows), 1)
        self.assertEqual(set(rows[0]), {"courseId", "code", "title", "enrolledAt"})
        self.assertEqual(rows[0]["code"], "CS101")

    def test_enrolling_twice_is_409(self):
        self.login_as(self.admin)
        self.client.post(self.url, {"courseId": self.course.id})
        self.assertErrorBody(self.client.post(self.url, {"courseId": self.course.id}), 409, self.url)

    def test_unknown_course_is_400(self):
        self.login_as(self.admin)
        body = self.assertErrorBody(self.client.post(self.url, {"courseId": 999}), 400, self.url)
        self.assertIn("courseId", body["fieldErrors"])

    def test_user_role_cannot_enroll(self):
        self.login_as(self.user)
        self.assertEqual(self.client.post(self.url, {"courseId": self.course.id}).status_code, 403)

    def test_enrollments_of_missing_student_is_404(self):
        self.login_as(self.admin)
        self.assertEqual(self.client.get("/api/students/999/enrollments").status_code, 404)


class SeedCommandTests(ApiTestCase):
    @override_settings(DEBUG=True)
    def test_seed_is_idempotent_and_creates_demo_accounts(self):
        get_user_model().objects.all().delete()
        call_command("seed", stdout=StringIO())
        call_command("seed", stdout=StringIO())  # running twice must not duplicate anything
        User = get_user_model()
        self.assertTrue(User.objects.get(username="admin").check_password("admin12345"))
        self.assertTrue(User.objects.get(username="admin").is_staff)
        self.assertFalse(User.objects.get(username="student").is_staff)
        self.assertEqual(Student.objects.count(), 30)
        self.assertEqual(Course.objects.count(), 5)
