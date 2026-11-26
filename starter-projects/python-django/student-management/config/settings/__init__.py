"""Settings are split by environment:

    base.py  - everything shared by every environment
    dev.py   - local development (DEBUG on, a throw-away secret key)
    test.py  - used by `python manage.py test` (fast password hashing, quiet logs)
    prod.py  - production (DEBUG off, secrets MUST come from environment variables)

Pick one with the DJANGO_SETTINGS_MODULE environment variable, e.g.
    DJANGO_SETTINGS_MODULE=config.settings.prod
"""
