from decimal import Decimal

from app.services.financial_health_service import calculate_financial_health
from tests.test_decision_service import example_projection


def test_score_exposes_components_and_flags_shortfall_even_when_average_score_is_positive():
    projection = example_projection()
    projection.starting_balance = Decimal("10000")
    result = calculate_financial_health(projection)
    assert result.status == "shortfall_risk"
    assert result.score == 67
    assert result.first_negative_date == "2027-01-05"
    assert [c.weight for c in result.components] == [30, 40, 30]
    assert result.cash_only_runway_days == 4


def test_zero_buffer_is_excluded_and_missing_spending_does_not_produce_perfect_score():
    projection = example_projection()
    projection.low_balance_threshold = Decimal("0")
    result = calculate_financial_health(projection)
    assert result.components[0].points is None
    assert result.score == 100
    for point in projection.timeline:
        point.scheduled_outflow = Decimal("0")
        point.variable_burn = Decimal("0")
    result = calculate_financial_health(projection)
    assert result.score is None
    assert result.status == "insufficient_data"
