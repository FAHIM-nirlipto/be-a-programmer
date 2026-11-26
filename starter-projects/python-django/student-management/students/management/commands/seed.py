"""`python manage.py seed` - fill the development database with demo data.

Creates (only if missing, so running it twice is safe):
    admin   / admin12345    role ADMIN (also a Django superuser -> can use /admin/)
    student / student12345  role USER  (read-only)
    5 courses and 30 students, with a few enrolments.
"""
import random
from datetime import date

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from students.models import Course, Enrollment, Student

DEMO_USERS = [
    # username, password, is_admin
    ("admin", "admin12345", True),
    ("student", "student12345", False),
]

COURSES = [
    ("CS101", "Introduction to Programming", 3),
    ("CS102", "Data Structures", 4),
    ("DB101", "Databases and SQL", 3),
    ("WEB101", "Web Development Basics", 3),
    ("MATH101", "Discrete Mathematics", 4),
]

FIRST_NAMES = ["Ayesha", "Rahim", "Nadia", "Tanvir", "Sara", "Imran", "Lina", "Omar", "Priya", "Kofi",
               "Mei", "Lucas", "Fatima", "Noah", "Zara"]
LAST_NAMES = ["Khan", "Ahmed", "Rahman", "Chowdhury", "Smith", "Garcia", "Chen", "Mensah", "Patel", "Silva"]


class Command(BaseCommand):
    help = "Create demo users (admin/admin12345, student/student12345), courses and students."

    def add_arguments(self, parser):
        parser.add_argument("--force", action="store_true", help="Allow seeding when DEBUG is False.")

    @transaction.atomic  # all or nothing
    def handle(self, *args, force=False, **options):
        if not settings.DEBUG and not force:
            raise CommandError("Refusing to create demo accounts with DEBUG=False. Use --force if you really mean it.")

        User = get_user_model()
        for username, password, is_admin in DEMO_USERS:
            user, created = User.objects.get_or_create(
                username=username, defaults={"is_staff": is_admin, "is_superuser": is_admin}
            )
            if created:
                user.set_password(password)  # hashes the password
                user.save()
            self.stdout.write(f"{'created' if created else 'exists '} user {username}")

        courses = []
        for code, title, credits in COURSES:
            course, _ = Course.objects.get_or_create(code=code, defaults={"title": title, "credits": credits})
            courses.append(course)

        rng = random.Random(42)  # fixed seed -> the same "random" data every time
        created_students = 0
        for i in range(30):
            first, last = FIRST_NAMES[i % len(FIRST_NAMES)], LAST_NAMES[i % len(LAST_NAMES)]
            grade = rng.randint(1, 12)
            student, created = Student.objects.get_or_create(
                email=f"{first}.{last}{i + 1}@example.org".lower(),
                defaults={
                    "first_name": first,
                    "last_name": last,
                    "grade": grade,
                    # roughly: grade 1 -> 6 years old ... grade 12 -> 17 years old
                    "date_of_birth": date(2026 - 5 - grade, rng.randint(1, 12), rng.randint(1, 28)),
                },
            )
            if created:
                created_students += 1
                for course in rng.sample(courses, k=2):
                    Enrollment.objects.get_or_create(student=student, course=course)

        self.stdout.write(self.style.SUCCESS(
            f"Seed complete: {len(courses)} courses, {created_students} new students "
            f"({Student.objects.count()} total)."
        ))
