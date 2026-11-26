"""Top-level URL map. Each app owns its own urls.py; this file just mounts them."""
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("api/auth/", include("accounts.urls")),
    path("api/", include("students.urls")),
    # OpenAPI schema + interactive Swagger UI (click "Authorize" and paste an accessToken)
    path("api/schema", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    # Django's built-in admin site - log in with admin / admin12345 after `manage.py seed`
    path("admin/", admin.site.urls),
]
