"""add_cashflow_core_tables

Revision ID: f1a2b3c4d5e6
Revises: e3f4a5b6c7d8
Create Date: 2026-12-17 12:45:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID

# revision identifiers, used by Alembic.
revision: str = 'f1a2b3c4d5e6'
down_revision: Union[str, None] = 'e3f4a5b6c7d8'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'cashflow_profiles',
        sa.Column('id', UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', UUID(as_uuid=True), nullable=False),
        sa.Column('current_balance', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0.00'),
        sa.Column('monthly_income_target', sa.Numeric(precision=12, scale=2), nullable=True),
        sa.Column('emergency_fund_target', sa.Numeric(precision=12, scale=2), nullable=False, server_default='0.00'),
        sa.Column('low_balance_threshold', sa.Numeric(precision=12, scale=2), nullable=False, server_default='2000.00'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint('emergency_fund_target >= 0', name='check_profile_emergency_target_non_negative'),
        sa.CheckConstraint('low_balance_threshold >= 0', name='check_profile_low_balance_non_negative'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id'),
    )
    op.create_index('ix_cashflow_profiles_user_id', 'cashflow_profiles', ['user_id'], unique=True)

    op.create_table(
        'incomes',
        sa.Column('id', UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=80), nullable=False),
        sa.Column('source', sa.String(length=30), nullable=False, server_default='salary'),
        sa.Column('amount', sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column('income_date', sa.Date(), nullable=False),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint('amount > 0', name='check_income_amount_positive'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_incomes_user_id', 'incomes', ['user_id'], unique=False)
    op.create_index('ix_incomes_income_date', 'incomes', ['income_date'], unique=False)
    op.create_index('ix_incomes_source', 'incomes', ['source'], unique=False)
    op.create_index('ix_incomes_user_date', 'incomes', ['user_id', 'income_date'], unique=False)

    op.create_table(
        'recurring_rules',
        sa.Column('id', UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', UUID(as_uuid=True), nullable=False),
        sa.Column('title', sa.String(length=80), nullable=False),
        sa.Column('rule_type', sa.String(length=16), nullable=False, server_default='expense'),
        sa.Column('amount', sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column('category_id', UUID(as_uuid=True), nullable=True),
        sa.Column('category_name', sa.String(length=50), nullable=False, server_default='General'),
        sa.Column('frequency', sa.String(length=16), nullable=False, server_default='monthly'),
        sa.Column('due_day', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('payment_mode', sa.String(length=20), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('last_logged_date', sa.Date(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint('amount > 0', name='check_recurring_amount_positive'),
        sa.CheckConstraint('due_day >= 1 AND due_day <= 31', name='check_recurring_due_day_range'),
        sa.ForeignKeyConstraint(['category_id'], ['categories.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_recurring_rules_user_id', 'recurring_rules', ['user_id'], unique=False)
    op.create_index('ix_recurring_user_type_active', 'recurring_rules', ['user_id', 'rule_type', 'is_active'], unique=False)


def downgrade() -> None:
    op.drop_index('ix_recurring_user_type_active', table_name='recurring_rules')
    op.drop_index('ix_recurring_rules_user_id', table_name='recurring_rules')
    op.drop_table('recurring_rules')

    op.drop_index('ix_incomes_user_date', table_name='incomes')
    op.drop_index('ix_incomes_source', table_name='incomes')
    op.drop_index('ix_incomes_income_date', table_name='incomes')
    op.drop_index('ix_incomes_user_id', table_name='incomes')
    op.drop_table('incomes')

    op.drop_index('ix_cashflow_profiles_user_id', table_name='cashflow_profiles')
    op.drop_table('cashflow_profiles')
