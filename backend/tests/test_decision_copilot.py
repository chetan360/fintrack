from decimal import Decimal
from unittest.mock import AsyncMock, patch

import pytest

from app.services.decision_copilot import DecisionIntent, extract_decision, is_decision_question, parse_explicit_decision
from app.schemas.cashflow import DecisionSimulationRequest


def test_compound_question_extracts_both_changes():
    message = "Can I buy a ₹25,000 laptop if my salary is delayed by 10 days?"
    assert is_decision_question(message)
    request = parse_explicit_decision(message)
    assert request.amount == Decimal("25000")
    assert request.scenario == "purchase"
    assert request.delay_income and request.delay_days == 10


def test_normal_spending_question_stays_on_existing_chat_path():
    assert not is_decision_question("How much did I spend this month?")


def test_ambiguous_query_does_not_guess_value():
    assert parse_explicit_decision("Can I buy a phone?") is None
    assert parse_explicit_decision("What if my salary is delayed?") is None
    assert parse_explicit_decision("Can I buy a ₹10,000 phone and a ₹5,000 watch?") is None


@pytest.mark.asyncio
async def test_structured_ai_extraction_and_provider_failure():
    provider = AsyncMock()
    provider.generate_structured.return_value = DecisionIntent(request=DecisionSimulationRequest(scenario="purchase", amount=15000, day_offset=3))
    with patch("app.services.decision_copilot.AIFactory.get_provider", return_value=provider):
        result = await extract_decision("Can I afford 15000 in three days?")
        assert result.request.amount == 15000
        provider.generate_structured.assert_awaited_once()
    with patch("app.services.decision_copilot.AIFactory.get_provider", side_effect=RuntimeError):
        result = await extract_decision("Can I afford a phone?")
        assert result.request is None and result.clarification
