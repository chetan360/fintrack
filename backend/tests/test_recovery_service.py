from decimal import Decimal
from uuid import uuid4

import pytest
from fastapi import HTTPException

from app.schemas.cashflow import DecisionSimulationRequest, RecoveryPlanRequest
from app.services.recovery_service import build_recovery_plan
from tests.test_decision_service import example_projection


def test_category_plan_protects_obligations_and_only_applies_selected_cuts():
    shopping, rent, subscriptions = uuid4(), uuid4(), uuid4()
    rows = [(shopping, "Shopping", Decimal("12000")), (rent, "Rent", Decimal("10000")),
            (subscriptions, "Subscriptions", Decimal("3000"))]
    decision = DecisionSimulationRequest(scenario="purchase", amount=12000, daily_saving=Decimal("80"))
    initial = build_recovery_plan(example_projection(), RecoveryPlanRequest(decision=decision), rows, {subscriptions}, set())
    assert [o.category_id for o in initial.options] == [shopping]
    assert initial.protected_category_count == 2
    assert initial.selected_daily_saving == 0
    assert initial.simulation.recovery_gap == initial.simulation.buffer_gap == Decimal("5300")
    selected = build_recovery_plan(example_projection(), RecoveryPlanRequest(decision=decision, selected_category_ids=[shopping, shopping]), rows, {subscriptions}, set())
    assert selected.selected_daily_saving == Decimal("100")  # capped by forecast burn
    assert selected.projected_saving == Decimal("2900")
    assert selected.simulation.recovery_gap < initial.simulation.recovery_gap
    assert selected.simulation.timeline[0].simulated == selected.simulation.timeline[0].recovery


def test_rejects_non_owned_or_protected_category_selection():
    essential = uuid4()
    for selected in (essential, uuid4()):
        with pytest.raises(HTTPException) as error:
            build_recovery_plan(example_projection(), RecoveryPlanRequest(decision=DecisionSimulationRequest(scenario="purchase", amount=12000), selected_category_ids=[selected]), [(essential, "Medical", Decimal("3000"))], set(), set())
        assert error.value.status_code == 422


def test_immediate_gap_cannot_be_recovered_with_future_savings():
    category = uuid4()
    result = build_recovery_plan(example_projection(), RecoveryPlanRequest(decision=DecisionSimulationRequest(scenario="emergency", amount=25000), selected_category_ids=[category]), [(category, "Shopping", Decimal("9000"))], set(), set())
    assert result.immediate_gap == Decimal("7000")
    assert result.simulation.recovery_gap >= result.immediate_gap
    assert result.first_remaining_breach == "2027-01-01"
