from datetime import date, timedelta
from decimal import Decimal

from app.schemas.cashflow import (
    CashflowProjectionResponse,
    DecisionDayPoint,
    DecisionSimulationRequest,
    DecisionSimulationResponse,
)


def simulate_decision(
    projection: CashflowProjectionResponse, request: DecisionSimulationRequest
) -> DecisionSimulationResponse:
    """Compare hypothetical changes against a single, unchanged cash-flow snapshot."""
    zero = Decimal("0")
    buffer = projection.low_balance_threshold
    points = projection.timeline
    saving = min(request.daily_saving, projection.variable_daily_burn)
    delayed_from = delayed_to = None
    delayed_amount = zero
    if request.scenario == "income_delay" or request.delay_income:
        next_income = next((p for p in points if p.scheduled_inflow > zero), None)
        if next_income:
            delayed_from = next_income.date
            delayed_to = (date.fromisoformat(delayed_from) + timedelta(days=request.delay_days)).isoformat()
            delayed_amount = next_income.scheduled_inflow

    timeline = []
    cumulative_saving = zero
    for index, point in enumerate(points):
        impact = zero
        if request.scenario in ("purchase", "emergency") and index >= request.day_offset:
            impact -= request.amount
        if delayed_from and delayed_from <= point.date < delayed_to:
            impact -= delayed_amount
        cumulative_saving += min(saving, point.variable_burn)
        simulated = point.projected_balance + impact
        timeline.append(DecisionDayPoint(
            date=point.date, label=point.label, baseline=point.projected_balance,
            simulated=simulated, recovery=simulated + cumulative_saving,
        ))

    baseline_lowest = min(p.baseline for p in timeline)
    scenario_lowest = min(p.simulated for p in timeline)
    recovery_lowest = min(p.recovery for p in timeline)
    earliest = None
    if request.scenario == "purchase":
        # Preserve the buffer from the purchase date through the end of the forecast.
        suffix_min = Decimal("Infinity")
        for index in range(len(points) - 1, request.day_offset - 1, -1):
            point = points[index]
            balance_without_purchase = point.projected_balance
            if delayed_from and delayed_from <= point.date < delayed_to:
                balance_without_purchase -= delayed_amount
            suffix_min = min(suffix_min, balance_without_purchase)
            if suffix_min - request.amount >= buffer:
                earliest = points[index].date

    return DecisionSimulationResponse(
        horizon_days=projection.horizon_days, buffer=buffer,
        starting_balance=projection.starting_balance,
        variable_daily_burn=projection.variable_daily_burn,
        baseline_lowest=baseline_lowest, scenario_lowest=scenario_lowest,
        recovery_lowest=recovery_lowest,
        first_buffer_breach=next((p.date for p in timeline if p.simulated < buffer), None),
        first_negative_date=next((p.date for p in timeline if p.simulated < zero), None),
        earliest_purchase_date=earliest,
        buffer_gap=max(zero, buffer - scenario_lowest),
        recovery_gap=max(zero, buffer - recovery_lowest),
        applied_daily_saving=saving,
        delayed_income_date=delayed_from, delayed_income_to=delayed_to,
        delayed_income_amount=delayed_amount, timeline=timeline, decision_request=request,
    )
