import re
from datetime import date, timedelta
from decimal import Decimal, ROUND_CEILING, ROUND_DOWN
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.category import Category
from app.models.expense import Expense
from app.models.recurring_rule import RecurringRule
from app.schemas.cashflow import (
    CashflowProjectionResponse, DecisionSimulationRequest, RecoveryOption,
    RecoveryPlanRequest, RecoveryPlanResponse,
)
from app.services.cashflow_service import CashflowService
from app.services.decision_service import simulate_decision

ZERO = Decimal("0")
CENT = Decimal("0.01")
# Protect common essential categories in addition to all active recurring obligations.
ESSENTIAL = re.compile(r"\b(rent|mortgage|utilities|utility|bills?|grocer(?:y|ies)|health|medical|medicine|pharmacy|insurance|education|school|tuition|loan|emi|debt|tax|childcare|transport(?:ation)?|fuel|petrol)\b", re.I)


def build_recovery_plan(
    projection: CashflowProjectionResponse,
    request: RecoveryPlanRequest,
    category_totals: list[tuple[UUID, str, Decimal]],
    protected_ids: set[UUID],
    protected_names: set[str],
) -> RecoveryPlanResponse:
    # A category plan replaces, rather than adds to, the manual daily reduction.
    decision = (request.decision or DecisionSimulationRequest(scenario="baseline")).model_copy(update={"daily_saving": ZERO})
    original = simulate_decision(projection, decision)
    eligible = []
    protected_count = 0
    for category_id, name, total in category_totals:
        if category_id in protected_ids or name.strip().casefold() in protected_names or ESSENTIAL.search(name):
            protected_count += 1
        elif total > ZERO:
            eligible.append((category_id, name, total))

    # Solve for the daily saving needed on each future day, accounting for earlier breaches.
    # The existing forecast does not accrue variable spending on today's closing point.
    immediate_gap = max(ZERO, original.buffer - original.timeline[0].simulated)
    required = max((max(ZERO, original.buffer - point.simulated) / Decimal(index)
                    for index, point in enumerate(original.timeline) if index > 0), default=ZERO).quantize(CENT, rounding=ROUND_CEILING)
    eligible_daily = sum((total / Decimal(30) for _, _, total in eligible), ZERO)
    # Aim for the required reduction while keeping examples at or below 50% of past spending.
    percentage = min(50, max(10, int((required / eligible_daily * 100).to_integral_value(rounding=ROUND_CEILING)))) if eligible_daily and required else 0
    options = []
    selected = set(request.selected_category_ids)
    for category_id, name, total in sorted(eligible, key=lambda row: (-row[2], row[1])):
        daily = (total / Decimal(30) * Decimal(percentage) / 100).quantize(CENT, rounding=ROUND_DOWN)
        if daily > ZERO:
            options.append(RecoveryOption(category_id=category_id, category_name=name, historical_spend=total,
                suggested_cut_percent=percentage, daily_saving=daily, selected=category_id in selected))
    if selected - {option.category_id for option in options}:
        raise HTTPException(status_code=422, detail="Selected recovery categories are not available in your current forecast. Refresh the plan.")

    requested_saving = sum((option.daily_saving for option in options if option.selected), ZERO)
    simulation = simulate_decision(projection, decision.model_copy(update={"daily_saving": requested_saving}))
    return RecoveryPlanResponse(options=options, simulation=simulation,
        target_daily_saving=required if required else None, immediate_gap=immediate_gap,
        selected_daily_saving=simulation.applied_daily_saving,
        projected_saving=simulation.timeline[-1].recovery - simulation.timeline[-1].simulated,
        first_remaining_breach=next((point.date for point in simulation.timeline if point.recovery < simulation.buffer), None),
        protected_category_count=protected_count,
    )


async def get_recovery_plan(session: AsyncSession, user_id: UUID, request: RecoveryPlanRequest) -> RecoveryPlanResponse:
    today = date.today()
    projection = await CashflowService.get_projection(session, user_id, days=30, today=today)
    totals = (await session.execute(
        select(Category.id, Category.name, func.sum(Expense.amount))
        .join(Expense, Expense.category_id == Category.id)
        .where(Category.user_id == user_id, Expense.user_id == user_id,
            Expense.expense_date >= today - timedelta(days=29), Expense.expense_date <= today)
        .group_by(Category.id, Category.name)
    )).all()
    rules = (await session.execute(select(RecurringRule.category_id, RecurringRule.category_name)
        .where(RecurringRule.user_id == user_id, RecurringRule.rule_type == "expense", RecurringRule.is_active.is_(True)))).all()
    return build_recovery_plan(projection, request, list(totals),
        {category_id for category_id, _ in rules if category_id},
        {name.strip().casefold() for _, name in rules})
