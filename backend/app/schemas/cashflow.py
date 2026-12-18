import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator


VALID_INCOME_SOURCES = ("salary", "freelance", "business", "investment", "refund", "gift", "other")
VALID_RULE_TYPES = ("income", "expense")
VALID_FREQUENCIES = ("weekly", "monthly", "yearly")
VALID_RECURRING_PAYMENT_MODES = ("cash", "card", "upi", "bank_transfer")


class CashflowProfileUpdate(BaseModel):
    current_balance: Optional[Decimal] = Field(default=None, decimal_places=2)
    monthly_income_target: Optional[Decimal] = Field(default=None, ge=0, decimal_places=2)
    emergency_fund_target: Optional[Decimal] = Field(default=None, ge=0, decimal_places=2)
    low_balance_threshold: Optional[Decimal] = Field(default=None, ge=0, decimal_places=2)


class CashflowProfileRead(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    current_balance: Decimal
    monthly_income_target: Optional[Decimal] = None
    emergency_fund_target: Decimal
    low_balance_threshold: Decimal
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class IncomeBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=80)
    source: str = Field(default="salary", description="Income source type")
    amount: Decimal = Field(..., gt=0, decimal_places=2)
    income_date: date = Field(default_factory=date.today)
    notes: Optional[str] = Field(default=None, max_length=500)

    @field_validator("source")
    @classmethod
    def validate_source(cls, v: str) -> str:
        normalized = v.strip().lower()
        if normalized not in VALID_INCOME_SOURCES:
            raise ValueError(f"Source must be one of: {', '.join(VALID_INCOME_SOURCES)}")
        return normalized

    @field_validator("income_date")
    @classmethod
    def validate_not_future_date(cls, v: date) -> date:
        if v > date.today():
            raise ValueError("Income date cannot be in the future")
        return v


class IncomeCreate(IncomeBase):
    adjust_balance: bool = Field(
        default=True,
        description="Whether to credit this inflow to the user's current liquid balance",
    )


class IncomeUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=80)
    source: Optional[str] = Field(default=None)
    amount: Optional[Decimal] = Field(default=None, gt=0, decimal_places=2)
    income_date: Optional[date] = Field(default=None)
    notes: Optional[str] = Field(default=None, max_length=500)

    @field_validator("source")
    @classmethod
    def validate_source(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            normalized = v.strip().lower()
            if normalized not in VALID_INCOME_SOURCES:
                raise ValueError(f"Source must be one of: {', '.join(VALID_INCOME_SOURCES)}")
            return normalized
        return None

    @field_validator("income_date")
    @classmethod
    def validate_not_future_date(cls, v: Optional[date]) -> Optional[date]:
        if v is not None and v > date.today():
            raise ValueError("Income date cannot be in the future")
        return v


class IncomeRead(IncomeBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RecurringRuleBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=80)
    rule_type: str = Field(default="expense")
    amount: Decimal = Field(..., gt=0, decimal_places=2)
    category_id: Optional[uuid.UUID] = Field(default=None)
    category_name: str = Field(default="General", min_length=1, max_length=50)
    frequency: str = Field(default="monthly")
    due_day: int = Field(default=1, ge=1, le=31)
    payment_mode: Optional[str] = Field(default="upi")
    is_active: bool = Field(default=True)
    notes: Optional[str] = Field(default=None, max_length=500)

    @field_validator("rule_type")
    @classmethod
    def validate_rule_type(cls, v: str) -> str:
        normalized = v.strip().lower()
        if normalized not in VALID_RULE_TYPES:
            raise ValueError("rule_type must be 'income' or 'expense'")
        return normalized

    @field_validator("frequency")
    @classmethod
    def validate_frequency(cls, v: str) -> str:
        normalized = v.strip().lower()
        if normalized not in VALID_FREQUENCIES:
            raise ValueError("frequency must be 'weekly', 'monthly', or 'yearly'")
        return normalized

    @field_validator("payment_mode")
    @classmethod
    def validate_payment_mode(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v.strip():
            normalized = v.strip().lower()
            if normalized not in VALID_RECURRING_PAYMENT_MODES:
                raise ValueError(
                    f"payment_mode must be one of: {', '.join(VALID_RECURRING_PAYMENT_MODES)}"
                )
            return normalized
        return None


class RecurringRuleCreate(RecurringRuleBase):
    pass


class RecurringRuleUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=80)
    rule_type: Optional[str] = Field(default=None)
    amount: Optional[Decimal] = Field(default=None, gt=0, decimal_places=2)
    category_id: Optional[uuid.UUID] = Field(default=None)
    category_name: Optional[str] = Field(default=None, min_length=1, max_length=50)
    frequency: Optional[str] = Field(default=None)
    due_day: Optional[int] = Field(default=None, ge=1, le=31)
    payment_mode: Optional[str] = Field(default=None)
    is_active: Optional[bool] = Field(default=None)
    notes: Optional[str] = Field(default=None, max_length=500)

    @field_validator("rule_type")
    @classmethod
    def validate_rule_type(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            normalized = v.strip().lower()
            if normalized not in VALID_RULE_TYPES:
                raise ValueError("rule_type must be 'income' or 'expense'")
            return normalized
        return None

    @field_validator("frequency")
    @classmethod
    def validate_frequency(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            normalized = v.strip().lower()
            if normalized not in VALID_FREQUENCIES:
                raise ValueError("frequency must be 'weekly', 'monthly', or 'yearly'")
            return normalized
        return None

    @field_validator("payment_mode")
    @classmethod
    def validate_payment_mode(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v.strip():
            normalized = v.strip().lower()
            if normalized not in VALID_RECURRING_PAYMENT_MODES:
                raise ValueError(
                    f"payment_mode must be one of: {', '.join(VALID_RECURRING_PAYMENT_MODES)}"
                )
            return normalized
        return None


class RecurringRuleRead(RecurringRuleBase):
    id: uuid.UUID
    last_logged_date: Optional[date] = None
    days_until_due: int = 0
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RecurringLogResult(BaseModel):
    rule_id: uuid.UUID
    rule_type: str
    logged_record_id: uuid.UUID
    logged_date: date
    amount: Decimal
    message: str


class UpcomingObligationItem(BaseModel):
    id: uuid.UUID
    title: str
    rule_type: str
    amount: Decimal
    due_day: int
    days_until_due: int
    category_name: str


class CashflowSummary(BaseModel):
    current_balance: Decimal
    monthly_income_target: Optional[Decimal] = None
    emergency_fund_target: Decimal
    low_balance_threshold: Decimal
    total_income_current_month: Decimal
    total_expense_current_month: Decimal
    net_cashflow_current_month: Decimal
    savings_rate_percent: float
    recurring_income_monthly: Decimal
    recurring_expense_monthly: Decimal
    net_recurring_monthly: Decimal
    avg_daily_burn: Decimal
    estimated_runway_days: Optional[int] = None
    upcoming_bills_7d: Decimal
    upcoming_bills_count: int
    emergency_fund_progress_percent: float
    is_low_balance_risk: bool
    upcoming_obligations: List[UpcomingObligationItem] = []


class ProjectionEventItem(BaseModel):
    title: str
    rule_type: str  # 'income' | 'expense' | 'stress_test'
    amount: Decimal


class ProjectionDayPoint(BaseModel):
    date: str
    label: str
    projected_balance: Decimal
    scheduled_inflow: Decimal
    scheduled_outflow: Decimal
    variable_burn: Decimal
    is_crunch: bool
    events: List[ProjectionEventItem] = []


class CashflowProjectionResponse(BaseModel):
    horizon_days: int
    starting_balance: Decimal
    ending_balance: Decimal
    lowest_balance: Decimal
    lowest_balance_date: str
    low_balance_threshold: Decimal
    variable_daily_burn: Decimal
    safe_to_spend_today: Decimal
    total_projected_inflow: Decimal
    total_projected_outflow: Decimal
    has_cash_crunch: bool
    crunch_days_count: int
    first_crunch_date: Optional[str] = None
    first_negative_date: Optional[str] = None
    crunch_summary: str
    income_drop_pct: float = 0.0
    extra_monthly_emi: Decimal = Decimal("0.00")
    timeline: List[ProjectionDayPoint] = []
