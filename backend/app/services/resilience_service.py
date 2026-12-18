from decimal import Decimal
import re
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.cashflow import (
    CashflowProjectionResponse, IncomeResilienceRequest, IncomeResilienceResponse,
    ResilienceBillAlert, ResilienceDayPoint, ResilienceIncomeRule, ResiliencePathSummary,
)
from app.services.cashflow_service import CashflowService
from app.schemas.ai import AIChatResponse

ZERO = Decimal("0")


def build_income_resilience(projection: CashflowProjectionResponse, request: IncomeResilienceRequest) -> IncomeResilienceResponse:
    """Compare three income assumptions using the same expense and balance snapshot."""
    selected = set(request.reliable_income_rule_ids)
    sources = {}
    for point in projection.timeline:
        for event in point.events:
            if event.rule_type == "income" and event.rule_id:
                source = sources.setdefault(event.rule_id, {"title": event.title, "total": ZERO, "dates": []})
                source["total"] += event.amount
                source["dates"].append(point.date)
    if selected - sources.keys():
        raise HTTPException(status_code=422, detail="One or more selected income sources are no longer in this forecast. Refresh your choices.")

    payments_by_day = {}
    for payment in request.expected_payments:
        if payment.day_offset >= len(projection.timeline):
            raise HTTPException(status_code=422, detail="Expected payment is outside the forecast period.")
        payments_by_day.setdefault(payment.day_offset, []).append(payment)

    planned_balance = reliable_balance = cash_balance = projection.starting_balance
    expected_total = reliable_total = ZERO
    timeline = []
    alerts = []
    buffer = projection.low_balance_threshold
    for index, point in enumerate(projection.timeline):
        payments = payments_by_day.get(index, [])
        planned_inflow = point.scheduled_inflow + sum((p.amount for p in payments), ZERO)
        reliable_inflow = sum((e.amount for e in point.events if e.rule_type == "income" and e.rule_id in selected), ZERO)
        reliable_inflow += sum((p.amount for p in payments if p.reliable), ZERO)
        outflow = point.scheduled_outflow + point.variable_burn
        planned_balance += planned_inflow - outflow
        reliable_balance += reliable_inflow - outflow
        cash_balance -= outflow
        expected_total += planned_inflow
        reliable_total += reliable_inflow
        timeline.append(ResilienceDayPoint(date=point.date, label=point.label, planned=planned_balance,
            reliable=reliable_balance, cash_only=cash_balance))
        if point.scheduled_outflow > ZERO and reliable_balance < buffer:
            alerts.append(ResilienceBillAlert(date=point.date,
                bills=[e.title for e in point.events if e.rule_type != "income"],
                scheduled_outflow=point.scheduled_outflow, reliable_balance=reliable_balance,
                gap=buffer - reliable_balance))

    def summarize(path: str) -> ResiliencePathSummary:
        balances = [getattr(point, path) for point in timeline]
        lowest = min(balances)
        first_negative = next((index for index, value in enumerate(balances) if value < ZERO), None)
        return ResiliencePathSummary(lowest_balance=lowest, ending_balance=balances[-1],
            buffer_gap=max(ZERO, buffer - lowest),
            first_buffer_breach=next((point.date for point in timeline if getattr(point, path) < buffer), None),
            first_negative_date=timeline[first_negative].date if first_negative is not None else None,
            runway_days=first_negative if first_negative is not None else len(timeline))

    uncertain = expected_total - reliable_total
    return IncomeResilienceResponse(horizon_days=projection.horizon_days, starting_balance=projection.starting_balance,
        buffer=buffer, daily_burn=projection.variable_daily_burn, expected_income=expected_total,
        reliable_income=reliable_total, uncertain_income=uncertain,
        reliance_percent=round(float(uncertain / expected_total * 100), 1) if expected_total else 0.0,
        scheduled_sources=[ResilienceIncomeRule(id=source_id, title=source["title"],
            total_expected=source["total"], dates=source["dates"], reliable=source_id in selected)
            for source_id, source in sources.items()],
        planned_summary=summarize("planned"), reliable_summary=summarize("reliable"),
        cash_only_summary=summarize("cash_only"), bill_alerts=alerts, timeline=timeline)


async def get_income_resilience(session: AsyncSession, user_id: UUID, request: IncomeResilienceRequest) -> IncomeResilienceResponse:
    projection = await CashflowService.get_projection(session, user_id, days=30)
    return build_income_resilience(projection, request)


def is_income_resilience_question(message: str) -> bool:
    return bool(re.search(r"\b(?:what if|how long|can i|could i|will i)\b", message, re.I) and
        re.search(r"\b(?:no income|without (?:any )?income|without (?:a |my )?salary|none of my (?:income|payments)|all (?:my )?income (?:stops|fails|is delayed))\b", message, re.I))


async def answer_income_resilience(session: AsyncSession, user_id: UUID) -> AIChatResponse:
    result = await get_income_resilience(session, user_id, IncomeResilienceRequest())
    path = result.cash_only_summary
    money = lambda amount: f"₹{amount:,.2f}"
    lines = ["**Your 30-day cash-only stress test**",
        f"If no upcoming income arrives, your lowest projected closing balance is **{money(path.lowest_balance)}**.",
        f"If all scheduled income arrives, the lowest projected closing balance is {money(result.planned_summary.lowest_balance)}.",
        (f"Your first negative closing balance is projected for **{path.first_negative_date}** ({path.runway_days} days from today)." if path.first_negative_date else "No negative closing balance is projected within the next 30 days."),
        f"Your estimated cash-buffer gap in the cash-only scenario is {money(path.buffer_gap)}. Your forecast uses recorded balance, scheduled bills and estimated variable spending."]
    if result.bill_alerts:
        first = result.bill_alerts[0]
        lines.append(f"Bill pressure on {first.date}: {', '.join(first.bills) or 'scheduled bills'} totaling {money(first.scheduled_outflow)}.")
    lines.append("Use Income Resilience on the dashboard to mark payments as reliable or add unpaid invoices. The 30-day forecast is an estimate, not a guarantee.")
    return AIChatResponse(reply="\n\n".join(lines), suggested_actions=["What if my salary is delayed by 10 days?", "What if I have an unexpected ₹5,000 expense today?"])
