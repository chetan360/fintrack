import datetime
import pytest


@pytest.mark.asyncio
async def test_cashflow_profile_and_incomes_flow(auth_client):
    # 1. Default profile created automatically
    prof_res = await auth_client.get("/api/v1/cashflow/profile")
    assert prof_res.status_code == 200
    assert float(prof_res.json()["data"]["current_balance"]) == 0.0

    # 2. Update balance & guardrails
    upd_res = await auth_client.put(
        "/api/v1/cashflow/profile",
        json={
            "current_balance": 25000.00,
            "monthly_income_target": 75000.00,
            "emergency_fund_target": 150000.00,
            "low_balance_threshold": 5000.00,
        },
    )
    assert upd_res.status_code == 200
    assert float(upd_res.json()["data"]["current_balance"]) == 25000.0

    # 3. Log income and verify automatic balance credit
    today_str = datetime.date.today().isoformat()
    inc_res = await auth_client.post(
        "/api/v1/cashflow/incomes",
        json={
            "title": "Monthly Salary",
            "source": "salary",
            "amount": 50000.00,
            "income_date": today_str,
            "adjust_balance": True,
        },
    )
    assert inc_res.status_code == 201
    inc_id = inc_res.json()["data"]["id"]

    # 4. Summary reflects updated liquid balance and inflow
    sum_res = await auth_client.get("/api/v1/cashflow/summary")
    assert sum_res.status_code == 200
    summary = sum_res.json()["data"]
    assert float(summary["current_balance"]) == 75000.0
    assert float(summary["total_income_current_month"]) == 50000.0
    assert float(summary["net_cashflow_current_month"]) == 50000.0
    assert summary["savings_rate_percent"] == 100.0

    # 5. List & delete income
    list_res = await auth_client.get("/api/v1/cashflow/incomes")
    assert list_res.status_code == 200
    assert len(list_res.json()["data"]) == 1

    del_res = await auth_client.delete(f"/api/v1/cashflow/incomes/{inc_id}")
    assert del_res.status_code == 200
    assert del_res.json()["data"]["deleted"] is True


@pytest.mark.asyncio
async def test_recurring_rules_and_one_click_logging(auth_client):
    today_day = datetime.date.today().day

    # 1. Create a recurring expense due today
    rec_res = await auth_client.post(
        "/api/v1/cashflow/recurring",
        json={
            "title": "JioFiber Broadband",
            "rule_type": "expense",
            "amount": 825.00,
            "category_name": "Utilities",
            "frequency": "monthly",
            "due_day": today_day,
            "payment_mode": "upi",
        },
    )
    assert rec_res.status_code == 201
    rule_id = rec_res.json()["data"]["id"]
    assert rec_res.json()["data"]["days_until_due"] == 0

    # 2. Summary counts it in upcoming 7d bills
    sum_res = await auth_client.get("/api/v1/cashflow/summary")
    assert sum_res.status_code == 200
    assert float(sum_res.json()["data"]["upcoming_bills_7d"]) == 825.0
    assert sum_res.json()["data"]["upcoming_bills_count"] == 1

    # 3. Log recurring rule -> creates Expense in PostgreSQL
    log_res = await auth_client.post(f"/api/v1/cashflow/recurring/{rule_id}/log")
    assert log_res.status_code == 200
    assert log_res.json()["data"]["rule_type"] == "expense"

    exp_list = await auth_client.get("/api/v1/expenses")
    assert exp_list.status_code == 200
    titles = [e["title"] for e in exp_list.json()["data"]]
    assert "JioFiber Broadband" in titles


@pytest.mark.asyncio
async def test_cashflow_multi_tenant_isolation(user_a_client, user_b_client):
    today_str = datetime.date.today().isoformat()
    create_inc = await user_a_client.post(
        "/api/v1/cashflow/incomes",
        json={
            "title": "User A Bonus",
            "source": "freelance",
            "amount": 12000.00,
            "income_date": today_str,
        },
    )
    assert create_inc.status_code == 201
    inc_id = create_inc.json()["data"]["id"]

    # User B cannot see or delete User A's income
    b_list = await user_b_client.get("/api/v1/cashflow/incomes")
    assert b_list.status_code == 200
    assert len(b_list.json()["data"]) == 0

    b_del = await user_b_client.delete(f"/api/v1/cashflow/incomes/{inc_id}")
    assert b_del.status_code == 404


@pytest.mark.asyncio
async def test_cashflow_30_day_projection_and_stress_test(auth_client):
    # 1. Set liquid balance = 10,000 and threshold = 3,000
    await auth_client.put(
        "/api/v1/cashflow/profile",
        json={"current_balance": 10000.00, "low_balance_threshold": 3000.00},
    )

    # 2. Add recurring bill of 8,500 due in 3 days -> triggers cash crunch
    due_in_3 = (datetime.date.today() + datetime.timedelta(days=3)).day
    rec_res = await auth_client.post(
        "/api/v1/cashflow/recurring",
        json={
            "title": "Apartment Rent",
            "rule_type": "expense",
            "amount": 8500.00,
            "category_name": "Rent",
            "frequency": "monthly",
            "due_day": due_in_3,
        },
    )
    assert rec_res.status_code == 201

    # 3. Baseline 30-day projection detects cash crunch
    proj_res = await auth_client.get("/api/v1/cashflow/projection?days=30")
    assert proj_res.status_code == 200
    proj = proj_res.json()["data"]
    assert proj["horizon_days"] == 30
    assert len(proj["timeline"]) == 30
    assert proj["has_cash_crunch"] is True
    assert float(proj["lowest_balance"]) <= 1500.0
    assert proj["crunch_days_count"] >= 1

    # 4. Stress test with extra EMI pushes balance negative
    stress_res = await auth_client.get(
        "/api/v1/cashflow/projection?days=30&income_drop_pct=20&extra_monthly_emi=5000"
    )
    assert stress_res.status_code == 200
    stress = stress_res.json()["data"]
    assert stress["income_drop_pct"] == 20.0
    assert float(stress["extra_monthly_emi"]) == 5000.0
    assert float(stress["lowest_balance"]) < float(proj["lowest_balance"])
    assert stress["first_negative_date"] is not None


@pytest.mark.asyncio
async def test_decision_simulation_uses_saved_cashflow_without_recording_expense(auth_client):
    await auth_client.put("/api/v1/cashflow/profile", json={"current_balance": 20000, "low_balance_threshold": 2000})
    before = await auth_client.get("/api/v1/cashflow/projection?days=30")
    response = await auth_client.post("/api/v1/cashflow/simulate-decision", json={"scenario": "purchase", "amount": 12000})
    assert response.status_code == 200
    data = response.json()["data"]
    assert len(data["timeline"]) == 30
    assert float(data["timeline"][0]["baseline"]) == float(before.json()["data"]["timeline"][0]["projected_balance"])
    assert float(data["timeline"][0]["baseline"]) - float(data["timeline"][0]["simulated"]) == 12000
    profile = await auth_client.get("/api/v1/cashflow/profile")
    assert float(profile.json()["data"]["current_balance"]) == 20000


@pytest.mark.asyncio
async def test_finny_chat_runs_actual_decision_projection(auth_client):
    await auth_client.put("/api/v1/cashflow/profile", json={"current_balance": 20000, "low_balance_threshold": 2000})
    response = await auth_client.post("/api/v1/ai/chat", json={"message": "Can I buy a ₹25,000 laptop today?"})
    assert response.status_code == 200
    data = response.json()["data"]
    assert "Projected shortfall" in data["reply"]
    simulation = data["decision_simulation"]
    assert len(simulation["timeline"]) == 30
    assert float(simulation["scenario_lowest"]) == -5000
    profile = await auth_client.get("/api/v1/cashflow/profile")
    assert float(profile.json()["data"]["current_balance"]) == 20000


@pytest.mark.asyncio
async def test_recovery_plan_uses_recent_user_expenses_and_excludes_fixed_bills(auth_client):
    categories = {}
    for name in ("Optional Shopping", "Rent", "Subscriptions"):
        existing = await auth_client.get("/api/v1/categories")
        category = next((c for c in existing.json()["data"] if c["name"] == name), None)
        if not category:
            res = await auth_client.post("/api/v1/categories", json={"name": name})
            assert res.status_code == 201
            category = res.json()["data"]
        categories[name] = category["id"]
        expense = await auth_client.post("/api/v1/expenses", json={"title": name, "category_id": category["id"], "amount": 3000, "expense_date": datetime.date.today().isoformat(), "payment_mode": "upi"})
        assert expense.status_code == 201
    rule = await auth_client.post("/api/v1/cashflow/recurring", json={"title": "Fixed Subscription", "rule_type": "expense", "amount": 100, "category_id": categories["Subscriptions"], "category_name": "Subscriptions", "due_day": 1})
    assert rule.status_code == 201
    await auth_client.put("/api/v1/cashflow/profile", json={"current_balance": 20000, "low_balance_threshold": 2000})
    decision = {"scenario": "purchase", "amount": 17000}
    response = await auth_client.post("/api/v1/cashflow/recovery-plan", json={"decision": decision})
    assert response.status_code == 200
    plan = response.json()["data"]
    assert [option["category_id"] for option in plan["options"]] == [categories["Optional Shopping"]]
    assert float(plan["selected_daily_saving"]) == 0
    selected = await auth_client.post("/api/v1/cashflow/recovery-plan", json={"decision": decision, "selected_category_ids": [categories["Optional Shopping"]]})
    assert selected.status_code == 200
    assert float(selected.json()["data"]["projected_saving"]) > 0
    rejected = await auth_client.post("/api/v1/cashflow/recovery-plan", json={"decision": decision, "selected_category_ids": [categories["Rent"]]})
    assert rejected.status_code == 422
    profile = await auth_client.get("/api/v1/cashflow/profile")
    assert float(profile.json()["data"]["current_balance"]) == 20000


@pytest.mark.asyncio
async def test_income_resilience_uses_real_payday_and_does_not_record_expected_payment(auth_client):
    await auth_client.put("/api/v1/cashflow/profile", json={"current_balance": 10000, "low_balance_threshold": 2000})
    today = datetime.date.today()
    rule = await auth_client.post("/api/v1/cashflow/recurring", json={"title": "Scheduled income", "rule_type": "income", "amount": 8000, "due_day": today.day})
    assert rule.status_code == 201
    rule_id = rule.json()["data"]["id"]
    payment = {"title": "Freelance invoice", "amount": 5000, "day_offset": 4, "reliable": False}
    response = await auth_client.post("/api/v1/cashflow/income-resilience", json={"reliable_income_rule_ids": [rule_id], "expected_payments": [payment]})
    assert response.status_code == 200
    result = response.json()["data"]
    assert float(result["uncertain_income"]) == 5000
    assert float(result["timeline"][4]["planned"]) - float(result["timeline"][4]["reliable"]) == 5000
    assert float(result["timeline"][0]["reliable"]) - float(result["timeline"][0]["cash_only"]) == 8000
    incomes = await auth_client.get("/api/v1/cashflow/incomes")
    assert not any(item["title"] == payment["title"] for item in incomes.json()["data"])
    chat = await auth_client.post("/api/v1/ai/chat", json={"message": "What if no income arrives in the next 30 days?"})
    assert chat.status_code == 200
    assert "cash-only stress test" in chat.json()["data"]["reply"]
    profile = await auth_client.get("/api/v1/cashflow/profile")
    assert float(profile.json()["data"]["current_balance"]) == 10000
    logged = await auth_client.post(f"/api/v1/cashflow/recurring/{rule_id}/log")
    assert logged.status_code == 200
    projection = await auth_client.get("/api/v1/cashflow/projection?days=30")
    assert float(projection.json()["data"]["starting_balance"]) == 18000
    assert float(projection.json()["data"]["timeline"][0]["scheduled_inflow"]) == 0


@pytest.mark.asyncio
async def test_financial_health_calculates_from_user_data_and_handles_empty_forecast(auth_client):
    empty = await auth_client.get("/api/v1/cashflow/financial-health")
    assert empty.status_code == 200
    assert empty.json()["data"]["score"] is None
    await auth_client.put("/api/v1/cashflow/profile", json={"current_balance": 15000, "low_balance_threshold": 3000})
    rule = await auth_client.post("/api/v1/cashflow/recurring", json={"title":"Rent", "amount": 2000, "rule_type":"expense", "due_day": datetime.date.today().day})
    assert rule.status_code == 201
    response = await auth_client.get("/api/v1/cashflow/financial-health")
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["score"] == 100
    assert len(data["components"]) == 3
    assert data["status"] == "resilient"
    chat = await auth_client.post("/api/v1/ai/chat", json={"message": "What is my financial health score?"})
    assert chat.status_code == 200
    assert "100/100" in chat.json()["data"]["reply"]

