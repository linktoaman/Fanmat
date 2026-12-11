"""Create and remove the event access schema."""

from pathlib import Path

from alembic import op
from sqlalchemy import text

revision = "0001_access"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Create the static schema shared by PostgreSQL and SQLite."""
    schema = Path(__file__).resolve().parents[1] / "0001_access.sql"
    for statement in schema.read_text(encoding="utf-8").split(";"):
        if statement.strip():
            op.execute(text(statement))


def downgrade() -> None:
    """Remove access tables in foreign-key dependency order."""
    for table in (
        "access_session",
        "access_staff_assignment",
        "access_sign_in_link",
        "access_invite",
        "access_roster_member",
        "access_event",
    ):
        op.drop_table(table)
