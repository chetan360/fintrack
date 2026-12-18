from datetime import date, timedelta
from decimal import Decimal

from app.schemas.cashflow import CashflowProjectionResponse, DecisionSimulationRequest, ProjectionDayPoint
from app.services.decision_service import simulate_decision


def example_projection():
    points = []
    balance = Decimal("20000")
    start = date(2027, 1, 1)
    for i in range(30):
        inflow = Decimal("20000") if i == 9 else Decimal("0")
        outflow = Decimal("10500") if i == 4 else Decimal("0")
        burn = Decimal("100") if i else Decimal("0")
        balance += inflow - outflow - burn
        day = start + timedelta(days=i)
        points.append(ProjectionDayPoint(date=day.isoformat(), label=day.strftime("%d %b"),
            projected_balance=balance, scheduled_inflow=inflow, scheduled_outflow=outflow,
            variable_burn=burn, is_crunch=False))
    return CashflowProjectionResponse.model_construct(horizon_days=30, starting_balance=Decimal("20000"),
        low_balance_threshold=Decimal("2000"), variable_daily_burn=Decimal("100"), timeline=points)


def test_purchase_identifies_shortfall_and_safe_date():
    result = simulate_decision(example_projection(), DecisionSimulationRequest(scenario="purchase", amount=12000))
    assert result.first_negative_date == "2027-01-05"
    assert result.scenario_lowest == Decimal("-3300")
    assert result.buffer_gap == Decimal("5300")
    assert result.earliest_purchase_date == "2027-01-10"
    assert result.timeline[0].baseline == Decimal("20000")


def test_delays_only_next_income_and_caps_savings():
    result = simulate_decision(example_projection(), DecisionSimulationRequest(scenario="income_delay", delay_days=7, daily_saving=150))
    assert result.delayed_income_date == "2027-01-10"
    assert result.delayed_income_to == "2027-01-17"
    assert result.timeline[9].baseline - result.timeline[9].simulated == Decimal("20000")
    assert result.timeline[16].baseline == result.timeline[16].simulated
    assert result.applied_daily_saving == Decimal("100")
    assert result.timeline[0].recovery == result.timeline[0].simulated


def test_emergency_starts_on_selected_day_and_does_not_change_baseline():
    projection = example_projection()
    result = simulate_decision(projection, DecisionSimulationRequest(scenario="emergency", amount=15000, day_offset=2))
    assert result.timeline[1].baseline == result.timeline[1].simulated
    assert result.timeline[2].baseline - result.timeline[2].simulated == Decimal("15000")
    assert projection.timeline[2].projected_balance == result.timeline[2].baseline


def test_combined_purchase_and_delay_changes_earliest_date():
    result = simulate_decision(example_projection(), DecisionSimulationRequest(scenario="purchase", amount=12000, delay_income=True, delay_days=7))
    assert result.earliest_purchase_date == "2027-01-17"
    assert result.timeline[9].baseline - result.timeline[9].simulated == Decimal("32000")
