"""HTTP endpoints for students, courses and enrolments.

A DRF ViewSet groups the CRUD actions for one resource; the router in urls.py turns it
into URLs:

    GET    /api/students        -> list()       POST /api/students      -> create()
    GET    /api/students/{id}   -> retrieve()   PUT  /api/students/{id} -> update()
    DELETE /api/students/{id}   -> destroy()
"""
import logging

from django.db import IntegrityError, transaction
from drf_spectacular.utils import extend_schema
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsAdminOrReadOnly
from config.exceptions import Conflict

from .filters import StudentFilter
from .models import Course, Enrollment, Student
from .serializers import CourseSerializer, EnrollmentRequestSerializer, EnrollmentSerializer, StudentSerializer

logger = logging.getLogger(__name__)


@extend_schema(tags=["students"])
class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_class = StudentFilter
    # ?sort=<json field>,<asc|desc>  ->  model field (see config/sorting.py)
    sort_fields = {
        "id": "id",
        "firstName": "first_name",
        "lastName": "last_name",
        "email": "email",
        "dateOfBirth": "date_of_birth",
        "grade": "grade",
        "createdAt": "created_at",
    }
    default_sort = ["id"]
    # The contract has no PATCH: PUT is a full update.
    http_method_names = ["get", "post", "put", "delete", "head", "options"]

    # --- duplicate email -> 409 ------------------------------------------------------
    def _ensure_email_free(self, email: str, exclude_id: int | None = None) -> None:
        clash = Student.objects.filter(email__iexact=email)
        if exclude_id is not None:
            clash = clash.exclude(pk=exclude_id)
        if clash.exists():
            raise Conflict(f"A student with email '{email}' already exists")

    def _save(self, serializer, exclude_id: int | None = None):
        self._ensure_email_free(serializer.validated_data["email"], exclude_id)
        try:
            # atomic(): if the INSERT/UPDATE fails, nothing is half-written.
            with transaction.atomic():
                return serializer.save()
        except IntegrityError:  # the UNIQUE index caught a race our check missed
            raise Conflict(f"A student with email '{serializer.validated_data['email']}' already exists")

    def perform_create(self, serializer):
        student = self._save(serializer)
        logger.info("Student %s created by %s", student.id, self.request.user.username)

    def perform_update(self, serializer):
        student = self._save(serializer, exclude_id=serializer.instance.pk)
        logger.info("Student %s updated by %s", student.id, self.request.user.username)

    def perform_destroy(self, instance):
        student_id = instance.id
        instance.delete()
        logger.info("Student %s deleted by %s", student_id, self.request.user.username)

    # --- /api/students/{id}/enrollments ----------------------------------------------
    @extend_schema(methods=["GET"], responses=EnrollmentSerializer(many=True))
    @extend_schema(methods=["POST"], request=EnrollmentRequestSerializer, responses={201: EnrollmentSerializer})
    @action(detail=True, methods=["get", "post"], pagination_class=None, filter_backends=[])
    def enrollments(self, request, pk=None):
        student = self.get_object()  # 404 if the student does not exist

        if request.method == "GET":
            rows = student.enrollments.select_related("course")  # one JOIN instead of N queries
            return Response(EnrollmentSerializer(rows, many=True).data)

        body = EnrollmentRequestSerializer(data=request.data)
        body.is_valid(raise_exception=True)
        course = body.validated_data["courseId"]  # already turned into a Course object
        if Enrollment.objects.filter(student=student, course=course).exists():
            raise Conflict(f"Student {student.id} is already enrolled in {course.code}")
        try:
            with transaction.atomic():
                enrollment = Enrollment.objects.create(student=student, course=course)
        except IntegrityError:
            raise Conflict(f"Student {student.id} is already enrolled in {course.code}")
        logger.info("Student %s enrolled in %s by %s", student.id, course.code, request.user.username)
        return Response(EnrollmentSerializer(enrollment).data, status=status.HTTP_201_CREATED)


@extend_schema(tags=["courses"])
class CourseViewSet(mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    """GET /api/courses (plain list, not paged) and POST /api/courses (ADMIN)."""

    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = None
    filter_backends = []

    def perform_create(self, serializer):
        code = serializer.validated_data["code"]
        if Course.objects.filter(code=code).exists():
            raise Conflict(f"A course with code '{code}' already exists")
        try:
            with transaction.atomic():
                course = serializer.save()
        except IntegrityError:
            raise Conflict(f"A course with code '{code}' already exists")
        logger.info("Course %s created by %s", course.code, self.request.user.username)
