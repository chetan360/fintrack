from decimal import Decimal
from uuid import uuid4

import pytest
from fastapi import HTTPException

from app.schemas.cashflow import ExpectedIncomePayment, IncomeResilienceRequest, ProjectionEventItem
from app.services.resilience_service import build_income_resilience
from tests.test_decision_service import example_projection


def test_irregular_payment_only_improves_expected_path_until_marked_reliable():
    projection = example_projection()
    salary_id = uuid4()
    projection.timeline[9].events = [ProjectionEventItem(title="Salary", rule_type="income", amount=20000, rule_id=salary_id)]
    payment = ExpectedIncomePayment(title="Invoice", amount=6000, day_offset=2)
    result = build_income_resilience(projection, IncomeResilienceRequest(reliable_income_rule_ids=[salary_id], expected_payments=[payment]))
    assert result.expected_income == 26000
    assert result.reliable_income == 20000
    assert result.uncertain_income == 6000
    assert result.timeline[1].planned == result.timeline[1].reliable
    assert result.timeline[2].planned - result.timeline[2].reliable == 6000
    assert result.timeline[9].reliable - result.timeline[9].cash_only == 20000
    assert result.scheduled_sources[0].reliable
    confirmed = build_income_resilience(projection, IncomeResilienceRequest(reliable_income_rule_ids=[salary_id], expected_payments=[payment.model_copy(update={"reliable": True})]))
    assert confirmed.uncertain_income == 0
    assert confirmed.timeline[-1].planned == confirmed.timeline[-1].reliable


def test_cash_only_forecast_reports_early_bill_pressure():
    projection = example_projection()
    projection.timeline[4].events = [ProjectionEventItem(title="Rent", rule_type="expense", amount=10500)]
    projection = projection.model_copy(update={"starting_balance": Decimal("10000")})
    result = build_income_resilience(projection, IncomeResilienceRequest())
    assert result.cash_only_summary.first_negative_date == "2027-01-05"
    assert result.cash_only_summary.runway_days == 4
    assert result.bill_alerts[0].bills == ["Rent"]
    assert result.bill_alerts[0].gap == Decimal("2900")


def test_unknown_reliable_rule_is_rejected():
    with pytest.raises(HTTPException) as error:
        build_income_resilience(example_projection(), IncomeResilienceRequest(reliable_income_rule_ids=[uuid4()]))
    assert error.value.status_code == 422
