"""The data model. Each class becomes a database table (via `manage.py makemigrations`).

    Student 1 ---- * Enrollment * ---- 1 Course

Python attributes use snake_case (first_name); the API exposes camelCase (firstName).
The serializers translate between the two.
"""
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Student(models.Model):
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    # unique=True creates a UNIQUE index: the database itself refuses duplicates,
    # even if two requests slip past our application-level check at the same moment.
    email = models.EmailField(max_length=254, unique=True)
    date_of_birth = models.DateField()
    grade = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(12)])
    created_at = models.DateTimeField(auto_now_add=True)  # set once, on INSERT
    courses = models.ManyToManyField("Course", through="Enrollment", related_name="students")

    class Meta:
        ordering = ["id"]
        indexes = [models.Index(fields=["last_name", "first_name"])]  # speeds up sort/search by name

    def __str__(self):
        return f"{self.first_name} {self.last_name} <{self.email}>"


class Course(models.Model):
    code = models.CharField(max_length=20, unique=True)
    title = models.CharField(max_length=100)
    credits = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(10)])

    class Meta:
        ordering = ["code"]

    def __str__(self):
        return f"{self.code} - {self.title}"


class Enrollment(models.Model):
    """A student taking a course. An explicit 'through' model lets us store enrolled_at."""

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="enrollments")
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="enrollments")
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["enrolled_at", "id"]
        constraints = [
            # A student can be enrolled in the same course only once.
            models.UniqueConstraint(fields=["student", "course"], name="unique_student_course"),
        ]

    def __str__(self):
        return f"{self.student_id} -> {self.course_id}"
