import uuid
from datetime import date
from decimal import Decimal
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_active_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.cashflow import (
    CashflowProfileRead,
    CashflowProfileUpdate,
    CashflowProjectionResponse,
    CashflowSummary,
    DecisionSimulationRequest,
    DecisionSimulationResponse,
    RecoveryPlanRequest,
    RecoveryPlanResponse,
    IncomeResilienceRequest,
    IncomeResilienceResponse,
    FinancialHealthResponse,
    IncomeCreate,
    IncomeRead,
    IncomeUpdate,
    RecurringLogResult,
    RecurringRuleCreate,
    RecurringRuleRead,
    RecurringRuleUpdate,
)
from app.schemas.common import ResponseEnvelope
from app.services.cashflow_service import CashflowService
from app.services.decision_service import simulate_decision
from app.services.recovery_service import get_recovery_plan
from app.services.resilience_service import get_income_resilience
from app.services.financial_health_service import get_financial_health

router = APIRouter()


@router.get("/financial-health", response_model=ResponseEnvelope[FinancialHealthResponse])
async def financial_health(current_user: User = Depends(get_current_active_user), session: AsyncSession = Depends(get_db)):
    return ResponseEnvelope(data=await get_financial_health(session, current_user.id))


@router.post("/income-resilience", response_model=ResponseEnvelope[IncomeResilienceResponse])
async def preview_income_resilience(
    payload: IncomeResilienceRequest,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    return ResponseEnvelope(data=await get_income_resilience(session, current_user.id, payload))


@router.post("/recovery-plan", response_model=ResponseEnvelope[RecoveryPlanResponse])
async def preview_recovery_plan(
    payload: RecoveryPlanRequest,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    return ResponseEnvelope(data=await get_recovery_plan(session, current_user.id, payload))


@router.post("/simulate-decision", response_model=ResponseEnvelope[DecisionSimulationResponse])
async def simulate_cashflow_decision(
    payload: DecisionSimulationRequest,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    projection = await CashflowService.get_projection(session, current_user.id, days=30)
    return ResponseEnvelope(data=simulate_decision(projection, payload))


@router.get(
    "/summary",
    response_model=ResponseEnvelope[CashflowSummary],
    summary="Get net cash-flow summary, savings rate, runway, and upcoming obligations",
)
async def get_cashflow_summary(
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    summary = await CashflowService.get_summary(session, user_id=current_user.id)
    return ResponseEnvelope(data=summary)


@router.get(
    "/projection",
    response_model=ResponseEnvelope[CashflowProjectionResponse],
    summary="Get 30-day forward cash-flow projection, cash-crunch alerts, and what-if stress test",
)
async def get_cashflow_projection(
    days: int = Query(30, ge=7, le=90, description="Projection horizon in days (7-90)"),
    income_drop_pct: float = Query(0.0, ge=0.0, le=90.0, description="Stress-test income drop percentage"),
    extra_monthly_emi: Decimal = Query(Decimal("0.00"), ge=0, description="Stress-test new monthly EMI commitment"),
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    projection = await CashflowService.get_projection(
        session=session,
        user_id=current_user.id,
        days=days,
        income_drop_pct=income_drop_pct,
        extra_monthly_emi=extra_monthly_emi,
    )
    return ResponseEnvelope(data=projection)


@router.get(
    "/profile",
    response_model=ResponseEnvelope[CashflowProfileRead],
    summary="Get user liquid balance and cash-flow guardrails",
)
async def get_cashflow_profile(
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    profile = await CashflowService.get_or_create_profile(session, user_id=current_user.id)
    return ResponseEnvelope(data=CashflowProfileRead.model_validate(profile))


@router.put(
    "/profile",
    response_model=ResponseEnvelope[CashflowProfileRead],
    summary="Update user liquid balance, income target, and safety thresholds",
)
async def update_cashflow_profile(
    payload: CashflowProfileUpdate,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    profile = await CashflowService.update_profile(session, user_id=current_user.id, payload=payload)
    return ResponseEnvelope(data=CashflowProfileRead.model_validate(profile))


@router.get(
    "/incomes",
    response_model=ResponseEnvelope[List[IncomeRead]],
    summary="List paginated cash inflows",
)
async def list_incomes(
    search: Optional[str] = Query(None, description="Search title or notes"),
    source: Optional[str] = Query(None, description="Filter by source"),
    date_from: Optional[date] = Query(None, description="Start date"),
    date_to: Optional[date] = Query(None, description="End date"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    items, meta = await CashflowService.list_incomes(
        session=session,
        user_id=current_user.id,
        search=search,
        source=source,
        date_from=date_from,
        date_to=date_to,
        page=page,
        page_size=page_size,
    )
    return ResponseEnvelope(data=items, meta=meta)


@router.post(
    "/incomes",
    response_model=ResponseEnvelope[IncomeRead],
    status_code=status.HTTP_201_CREATED,
    summary="Log a cash inflow",
)
async def create_income(
    payload: IncomeCreate,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    income = await CashflowService.create_income(session, user_id=current_user.id, payload=payload)
    return ResponseEnvelope(data=IncomeRead.model_validate(income))


@router.put(
    "/incomes/{income_id}",
    response_model=ResponseEnvelope[IncomeRead],
    summary="Update a cash inflow",
)
async def update_income(
    income_id: uuid.UUID,
    payload: IncomeUpdate,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    income = await CashflowService.update_income(
        session, user_id=current_user.id, income_id=income_id, payload=payload
    )
    return ResponseEnvelope(data=IncomeRead.model_validate(income))


@router.delete(
    "/incomes/{income_id}",
    response_model=ResponseEnvelope[dict],
    summary="Delete a cash inflow",
)
async def delete_income(
    income_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    await CashflowService.delete_income(session, user_id=current_user.id, income_id=income_id)
    return ResponseEnvelope(data={"deleted": True, "id": str(income_id)})


@router.get(
    "/recurring",
    response_model=ResponseEnvelope[List[RecurringRuleRead]],
    summary="List DB-backed recurring bills, subscriptions, and paydays",
)
async def list_recurring_rules(
    rule_type: Optional[str] = Query(None, description="Filter by 'income' or 'expense'"),
    active_only: bool = Query(False, description="Only return active recurring rules"),
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    items = await CashflowService.list_recurring_rules(
        session=session,
        user_id=current_user.id,
        rule_type=rule_type,
        active_only=active_only,
    )
    return ResponseEnvelope(data=items)


@router.post(
    "/recurring",
    response_model=ResponseEnvelope[RecurringRuleRead],
    status_code=status.HTTP_201_CREATED,
    summary="Create a recurring bill, subscription, or scheduled income rule",
)
async def create_recurring_rule(
    payload: RecurringRuleCreate,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    rule = await CashflowService.create_recurring_rule(
        session, user_id=current_user.id, payload=payload
    )
    return ResponseEnvelope(data=rule)


@router.put(
    "/recurring/{rule_id}",
    response_model=ResponseEnvelope[RecurringRuleRead],
    summary="Update a recurring rule",
)
async def update_recurring_rule(
    rule_id: uuid.UUID,
    payload: RecurringRuleUpdate,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    rule = await CashflowService.update_recurring_rule(
        session, user_id=current_user.id, rule_id=rule_id, payload=payload
    )
    return ResponseEnvelope(data=rule)


@router.delete(
    "/recurring/{rule_id}",
    response_model=ResponseEnvelope[dict],
    summary="Delete a recurring rule",
)
async def delete_recurring_rule(
    rule_id: uuid.UUID,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    await CashflowService.delete_recurring_rule(session, user_id=current_user.id, rule_id=rule_id)
    return ResponseEnvelope(data={"deleted": True, "id": str(rule_id)})


@router.post(
    "/recurring/{rule_id}/log",
    response_model=ResponseEnvelope[RecurringLogResult],
    summary="Log a recurring bill or payday for the current period into PostgreSQL",
)
async def log_recurring_rule(
    rule_id: uuid.UUID,
    log_date: Optional[date] = Query(None, description="Optional override date (defaults to today)"),
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_db),
):
    result = await CashflowService.log_recurring_rule(
        session, user_id=current_user.id, rule_id=rule_id, log_date=log_date
    )
    return ResponseEnvelope(data=result)
