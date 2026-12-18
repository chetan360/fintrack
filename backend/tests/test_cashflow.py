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

