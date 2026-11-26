#!/usr/bin/env python
"""Django's command-line utility for administrative tasks.

Which settings module is used?
  1. Whatever DJANGO_SETTINGS_MODULE is set to in your environment, otherwise
  2. config.settings.test when you run `python manage.py test`, otherwise
  3. config.settings.dev (local development).
"""
import os
import sys


def main():
    default_settings = "config.settings.test" if "test" in sys.argv[1:2] else "config.settings.dev"
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", default_settings)
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Did you activate the virtual environment "
            "(.venv) and run `pip install -r requirements.txt`?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
