"""ORM models package.

Full vault, key holder, access request, and audit log schemas will be added
in subsequent tasks via Alembic migrations.
"""

from app.database.session import Base

__all__ = ["Base"]
