# Student Management API - container image.
# NOTE: written as a learning example and NOT yet tested (no Docker on the authoring machine).
#
#   docker build -t student-management-django .
#   docker run --rm -p 8000:8000 -e DJANGO_SECRET_KEY=$(openssl rand -hex 32) \
#              -v student-data:/data student-management-django
#
# This image runs Django's development server with dev settings so it behaves exactly like
# your laptop (including the seeded admin/student accounts). For real production use a
# WSGI server such as gunicorn with config.settings.prod.
FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DATABASE_PATH=/data/db.sqlite3 \
    DJANGO_ALLOWED_HOSTS=* \
    DJANGO_SETTINGS_MODULE=config.settings.dev

WORKDIR /app

# Install dependencies first: this layer is cached until requirements.txt changes.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Run as a non-root user.
RUN useradd --create-home appuser && mkdir -p /data && chown appuser /data
USER appuser

EXPOSE 8000
VOLUME ["/data"]

CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py seed && python manage.py runserver 0.0.0.0:8000"]
