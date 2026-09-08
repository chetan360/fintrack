"""add_email_to_verification_tokens

Revision ID: e3f4a5b6c7d8
Revises: 9c2d1e4f6a8b
Create Date: 2026-09-08 16:15:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID

# revision identifiers, used by Alembic.
revision: str = 'e3f4a5b6c7d8'
down_revision: Union[str, None] = '9c2d1e4f6a8b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Make user_id nullable to support pre-registration OTPs
    op.alter_column(
        'email_verification_tokens',
        'user_id',
        existing_type=UUID(as_uuid=True),
        nullable=True,
    )
    # 2. Add email column for pre-registration OTP lookups
    op.add_column(
        'email_verification_tokens',
        sa.Column('email', sa.String(length=255), nullable=True),
    )
    # 3. Create index on email column
    op.create_index(
        'ix_email_verification_tokens_email',
        'email_verification_tokens',
        ['email'],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index('ix_email_verification_tokens_email', table_name='email_verification_tokens')
    op.drop_column('email_verification_tokens', 'email')
    op.alter_column(
        'email_verification_tokens',
        'user_id',
        existing_type=UUID(as_uuid=True),
        nullable=False,
    )
