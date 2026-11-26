from rest_framework.routers import SimpleRouter

from .views import CourseViewSet, StudentViewSet

# trailing_slash=False -> /api/students (not /api/students/), as in the contract.
router = SimpleRouter(trailing_slash=False)
router.register("students", StudentViewSet, basename="student")
router.register("courses", CourseViewSet, basename="course")

urlpatterns = router.urls
