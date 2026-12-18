from decimal import Decimal, ROUND_HALF_UP
from uuid import UUID
import re

from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.cashflow import (
    CashflowProjectionResponse, FinancialHealthComponent, FinancialHealthResponse,
    IncomeResilienceRequest,
)
from app.schemas.ai import AIChatResponse
from app.services.cashflow_service import CashflowService
from app.services.resilience_service import build_income_resilience


def calculate_financial_health(projection: CashflowProjectionResponse) -> FinancialHealthResponse:
    """A transparent cash-flow wellness indicator, never a credit or risk probability score."""
    zero = Decimal("0")
    horizon = len(projection.timeline)
    buffer = projection.low_balance_threshold
    balance = projection.starting_balance
    resilience = build_income_resilience(projection, IncomeResilienceRequest())
    cash_only = resilience.cash_only_summary
    planned = resilience.planned_summary
    covered = sum(point.planned >= buffer for point in resilience.timeline)
    has_spending_data = any(point.scheduled_outflow > zero or point.variable_burn > zero for point in projection.timeline)
    buffer_ratio = min(Decimal("1"), max(zero, balance) / buffer) if buffer > zero else None
    components = [
        FinancialHealthComponent(key="buffer", label="Cash buffer", weight=30,
            points=float((buffer_ratio * 30).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)) if buffer_ratio is not None and has_spending_data else None,
            explanation=f"Recorded cash of ₹{balance:,.2f} against your ₹{buffer:,.2f} buffer." if buffer > zero else "Set a positive cash buffer to include this component."),
        FinancialHealthComponent(key="coverage", label="Forecast coverage", weight=40,
            points=float((Decimal(covered) / horizon * 40).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)) if has_spending_data else None,
            explanation=f"{covered} of {horizon} projected closing balances meet your buffer, assuming scheduled income arrives."),
        FinancialHealthComponent(key="runway", label="Income-independent runway", weight=30,
            points=float((Decimal(cash_only.runway_days) / horizon * 30).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)) if has_spending_data else None,
            explanation=f"{cash_only.runway_days} of {horizon} days before a negative closing balance if no future income arrives."),
    ]
    available = [component for component in components if component.points is not None]
    score = int((sum((Decimal(str(c.points)) for c in available), zero) / sum(c.weight for c in available) * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP)) if available else None
    if not has_spending_data:
        status = "insufficient_data"
        explanation = "Add recent spending or scheduled bills and confirm your balance to calculate a meaningful score."
    elif balance < zero or planned.first_negative_date:
        status = "shortfall_risk"
        explanation = "Your current balance or planned forecast falls below zero. Explore a recovery plan before taking on additional spending."
    elif balance < buffer or planned.first_buffer_breach:
        status = "buffer_risk"
        explanation = "Your recorded balance or projected closing balance falls below your chosen cash buffer."
    elif cash_only.first_negative_date:
        status = "income_dependent"
        explanation = "Your scheduled-income forecast covers the buffer, but a shortfall is possible if future income does not arrive."
    else:
        status = "resilient"
        explanation = "The planned forecast covers your buffer, and the cash-only scenario avoids negative closing balances for 30 days."
    return FinancialHealthResponse(score=score, as_of=projection.timeline[0].date, horizon_days=horizon, status=status,
        components=components, current_balance=balance, cash_buffer=buffer,
        first_negative_date=planned.first_negative_date, first_buffer_breach=planned.first_buffer_breach,
        cash_only_runway_days=cash_only.runway_days, projected_buffer_gap=max(planned.buffer_gap, buffer - balance, zero),
        explanation=explanation)


async def get_financial_health(session: AsyncSession, user_id: UUID) -> FinancialHealthResponse:
    projection = await CashflowService.get_projection(session, user_id, days=30)
    return calculate_financial_health(projection)


def is_financial_health_question(message: str) -> bool:
    return bool(re.search(r"\b(?:financial health|cash[- ]flow health|financial wellness)\s+(?:score|rating)\b", message, re.I))


async def answer_financial_health(session: AsyncSession, user_id: UUID) -> AIChatResponse:
    result = await get_financial_health(session, user_id)
    heading = f"**Your Financial Health Score: {result.score}/100**" if result.score is not None else "**Financial Health Score: more data needed**"
    lines = [heading, result.explanation]
    for component in result.components:
        points = f"{component.points:g}/{component.weight}" if component.points is not None else "not scored"
        lines.append(f"- **{component.label} ({points}):** {component.explanation}")
    lines.append("This is FinTrack's 30-day planning indicator, not an official credit score or a guarantee. Missing components are excluded from the normalized score.")
    return AIChatResponse(reply="\n\n".join(lines), suggested_actions=["What if no income arrives in the next 30 days?", "Can I buy a ₹12,000 phone today?"])
