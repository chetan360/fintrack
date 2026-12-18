import calendar
import math
import uuid
from datetime import date, timedelta
from decimal import Decimal
from typing import List, Optional, Tuple
from fastapi import HTTPException, status
from sqlalchemy import and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.cashflow_profile import CashflowProfile
from app.models.category import Category
from app.models.expense import Expense
from app.models.income import Income
from app.models.recurring_rule import RecurringRule
from app.schemas.cashflow import (
    CashflowProfileUpdate,
    CashflowProjectionResponse,
    CashflowSummary,
    IncomeCreate,
    IncomeRead,
    IncomeUpdate,
    ProjectionDayPoint,
    ProjectionEventItem,
    RecurringLogResult,
    RecurringRuleCreate,
    RecurringRuleRead,
    RecurringRuleUpdate,
    UpcomingObligationItem,
)
from app.schemas.common import PaginationMeta


def _days_until_due(due_day: int, today: date) -> int:
    """Compute calendar days until next occurrence of due_day (1..31) from today."""
    last_day_this_month = calendar.monthrange(today.year, today.month)[1]
    effective_this_month = min(due_day, last_day_this_month)
    if effective_this_month >= today.day:
        return effective_this_month - today.day

    if today.month == 12:
        next_year, next_month = today.year + 1, 1
    else:
        next_year, next_month = today.year, today.month + 1
    last_day_next_month = calendar.monthrange(next_year, next_month)[1]
    effective_next_month = min(due_day, last_day_next_month)
    next_due = date(next_year, next_month, effective_next_month)
    return (next_due - today).days


def _monthly_normalized_amount(amount: Decimal, frequency: str) -> Decimal:
    """Normalize weekly/monthly/yearly recurring amounts to a monthly equivalent."""
    freq = (frequency or "monthly").lower()
    if freq == "weekly":
        return (amount * Decimal("4.33")).quantize(Decimal("0.01"))
    if freq == "yearly":
        return (amount / Decimal("12")).quantize(Decimal("0.01"))
    return amount.quantize(Decimal("0.01"))


class CashflowService:
    @staticmethod
    async def get_or_create_profile(
        session: AsyncSession,
        user_id: uuid.UUID,
    ) -> CashflowProfile:
        stmt = select(CashflowProfile).where(CashflowProfile.user_id == user_id)
        profile = (await session.execute(stmt)).scalar_one_or_none()
        if not profile:
            profile = CashflowProfile(
                user_id=user_id,
                current_balance=Decimal("0.00"),
                emergency_fund_target=Decimal("0.00"),
                low_balance_threshold=Decimal("2000.00"),
            )
            session.add(profile)
            await session.commit()
            await session.refresh(profile)
        return profile

    @staticmethod
    async def update_profile(
        session: AsyncSession,
        user_id: uuid.UUID,
        payload: CashflowProfileUpdate,
    ) -> CashflowProfile:
        profile = await CashflowService.get_or_create_profile(session, user_id)
        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(profile, key, value)
        await session.commit()
        await session.refresh(profile)
        return profile

    @staticmethod
    async def list_incomes(
        session: AsyncSession,
        user_id: uuid.UUID,
        search: Optional[str] = None,
        source: Optional[str] = None,
        date_from: Optional[date] = None,
        date_to: Optional[date] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> Tuple[List[IncomeRead], PaginationMeta]:
        query = select(Income).where(Income.user_id == user_id)
        if search:
            term = f"%{search.strip()}%"
            query = query.where(or_(Income.title.ilike(term), Income.notes.ilike(term)))
        if source:
            query = query.where(Income.source == source.strip().lower())
        if date_from:
            query = query.where(Income.income_date >= date_from)
        if date_to:
            query = query.where(Income.income_date <= date_to)

        count_query = select(func.count()).select_from(query.subquery())
        total = (await session.execute(count_query)).scalar_one()

        query = query.order_by(Income.income_date.desc(), Income.created_at.desc())
        offset = (page - 1) * page_size
        rows = (await session.execute(query.offset(offset).limit(page_size))).scalars().all()

        items = [IncomeRead.model_validate(row) for row in rows]
        total_pages = math.ceil(total / page_size) if total > 0 else 0
        meta = PaginationMeta(page=page, page_size=page_size, total=total, total_pages=total_pages)
        return items, meta

    @staticmethod
    async def create_income(
        session: AsyncSession,
        user_id: uuid.UUID,
        payload: IncomeCreate,
    ) -> Income:
        income = Income(
            user_id=user_id,
            title=payload.title.strip(),
            source=payload.source,
            amount=payload.amount,
            income_date=payload.income_date,
            notes=payload.notes.strip() if payload.notes else None,
        )
        session.add(income)

        if payload.adjust_balance:
            profile = await CashflowService.get_or_create_profile(session, user_id)
            profile.current_balance = (profile.current_balance or Decimal("0.00")) + payload.amount

        await session.commit()
        await session.refresh(income)
        return income

    @staticmethod
    async def update_income(
        session: AsyncSession,
        user_id: uuid.UUID,
        income_id: uuid.UUID,
        payload: IncomeUpdate,
    ) -> Income:
        stmt = select(Income).where(and_(Income.id == income_id, Income.user_id == user_id))
        income = (await session.execute(stmt)).scalar_one_or_none()
        if not income:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Income record not found")

        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            if isinstance(value, str) and key in ("title", "notes"):
                value = value.strip()
            setattr(income, key, value)

        await session.commit()
        await session.refresh(income)
        return income

    @staticmethod
    async def delete_income(
        session: AsyncSession,
        user_id: uuid.UUID,
        income_id: uuid.UUID,
    ) -> None:
        stmt = select(Income).where(and_(Income.id == income_id, Income.user_id == user_id))
        income = (await session.execute(stmt)).scalar_one_or_none()
        if not income:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Income record not found")
        await session.delete(income)
        await session.commit()

    @staticmethod
    def _serialize_recurring(rule: RecurringRule, today: Optional[date] = None) -> RecurringRuleRead:
        ref_today = today or date.today()
        return RecurringRuleRead(
            id=rule.id,
            title=rule.title,
            rule_type=rule.rule_type,
            amount=rule.amount,
            category_id=rule.category_id,
            category_name=rule.category_name,
            frequency=rule.frequency,
            due_day=rule.due_day,
            payment_mode=rule.payment_mode,
            is_active=rule.is_active,
            last_logged_date=rule.last_logged_date,
            notes=rule.notes,
            days_until_due=_days_until_due(rule.due_day, ref_today),
            created_at=rule.created_at,
            updated_at=rule.updated_at,
        )

    @staticmethod
    async def list_recurring_rules(
        session: AsyncSession,
        user_id: uuid.UUID,
        rule_type: Optional[str] = None,
        active_only: bool = False,
    ) -> List[RecurringRuleRead]:
        query = select(RecurringRule).where(RecurringRule.user_id == user_id)
        if rule_type:
            query = query.where(RecurringRule.rule_type == rule_type.strip().lower())
        if active_only:
            query = query.where(RecurringRule.is_active.is_(True))
        query = query.order_by(RecurringRule.due_day.asc(), RecurringRule.created_at.desc())
        rows = (await session.execute(query)).scalars().all()
        today = date.today()
        return [CashflowService._serialize_recurring(r, today) for r in rows]

    @staticmethod
    async def create_recurring_rule(
        session: AsyncSession,
        user_id: uuid.UUID,
        payload: RecurringRuleCreate,
    ) -> RecurringRuleRead:
        resolved_cat_id = payload.category_id
        resolved_cat_name = payload.category_name.strip()
        if resolved_cat_id:
            cat_stmt = select(Category).where(
                and_(Category.id == resolved_cat_id, Category.user_id == user_id)
            )
            cat = (await session.execute(cat_stmt)).scalar_one_or_none()
            if not cat:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
            resolved_cat_name = cat.name

        rule = RecurringRule(
            user_id=user_id,
            title=payload.title.strip(),
            rule_type=payload.rule_type,
            amount=payload.amount,
            category_id=resolved_cat_id,
            category_name=resolved_cat_name,
            frequency=payload.frequency,
            due_day=payload.due_day,
            payment_mode=payload.payment_mode,
            is_active=payload.is_active,
            notes=payload.notes.strip() if payload.notes else None,
        )
        session.add(rule)
        await session.commit()
        await session.refresh(rule)
        return CashflowService._serialize_recurring(rule)

    @staticmethod
    async def update_recurring_rule(
        session: AsyncSession,
        user_id: uuid.UUID,
        rule_id: uuid.UUID,
        payload: RecurringRuleUpdate,
    ) -> RecurringRuleRead:
        stmt = select(RecurringRule).where(
            and_(RecurringRule.id == rule_id, RecurringRule.user_id == user_id)
        )
        rule = (await session.execute(stmt)).scalar_one_or_none()
        if not rule:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recurring rule not found")

        update_data = payload.model_dump(exclude_unset=True)
        if "category_id" in update_data and update_data["category_id"] is not None:
            cat_stmt = select(Category).where(
                and_(Category.id == update_data["category_id"], Category.user_id == user_id)
            )
            cat = (await session.execute(cat_stmt)).scalar_one_or_none()
            if not cat:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
            update_data["category_name"] = cat.name

        for key, value in update_data.items():
            if isinstance(value, str) and key in ("title", "category_name", "notes"):
                value = value.strip()
            setattr(rule, key, value)

        await session.commit()
        await session.refresh(rule)
        return CashflowService._serialize_recurring(rule)

    @staticmethod
    async def delete_recurring_rule(
        session: AsyncSession,
        user_id: uuid.UUID,
        rule_id: uuid.UUID,
    ) -> None:
        stmt = select(RecurringRule).where(
            and_(RecurringRule.id == rule_id, RecurringRule.user_id == user_id)
        )
        rule = (await session.execute(stmt)).scalar_one_or_none()
        if not rule:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recurring rule not found")
        await session.delete(rule)
        await session.commit()

    @staticmethod
    async def _resolve_or_create_category(
        session: AsyncSession,
        user_id: uuid.UUID,
        category_id: Optional[uuid.UUID],
        category_name: str,
    ) -> Category:
        if category_id:
            cat = (
                await session.execute(
                    select(Category).where(and_(Category.id == category_id, Category.user_id == user_id))
                )
            ).scalar_one_or_none()
            if cat:
                return cat

        clean_name = (category_name or "General").strip()[:50]
        existing = (
            await session.execute(
                select(Category).where(
                    and_(
                        Category.user_id == user_id,
                        func.lower(Category.name) == clean_name.lower(),
                    )
                )
            )
        ).scalar_one_or_none()
        if existing:
            return existing

        fallback = (
            await session.execute(
                select(Category).where(
                    and_(
                        Category.user_id == user_id,
                        func.lower(Category.name).in_(["utilities", "bills", "entertainment", "other"]),
                    )
                )
            )
        ).scalars().first()
        if fallback and clean_name.lower() == "general":
            return fallback

        new_cat = Category(user_id=user_id, name=clean_name)
        session.add(new_cat)
        await session.flush()
        return new_cat

    @staticmethod
    async def log_recurring_rule(
        session: AsyncSession,
        user_id: uuid.UUID,
        rule_id: uuid.UUID,
        log_date: Optional[date] = None,
    ) -> RecurringLogResult:
        stmt = select(RecurringRule).where(
            and_(RecurringRule.id == rule_id, RecurringRule.user_id == user_id)
        )
        rule = (await session.execute(stmt)).scalar_one_or_none()
        if not rule:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recurring rule not found")

        effective_date = log_date or date.today()
        if effective_date > date.today():
            effective_date = date.today()

        profile = await CashflowService.get_or_create_profile(session, user_id)

        if rule.rule_type == "income":
            income = Income(
                user_id=user_id,
                title=rule.title,
                source="salary" if "salary" in rule.title.lower() else "other",
                amount=rule.amount,
                income_date=effective_date,
                notes=f"Logged from recurring rule ({rule.frequency}, day {rule.due_day})",
            )
            session.add(income)
            profile.current_balance = (profile.current_balance or Decimal("0.00")) + rule.amount
            rule.last_logged_date = effective_date
            await session.commit()
            await session.refresh(income)
            return RecurringLogResult(
                rule_id=rule.id,
                rule_type="income",
                logged_record_id=income.id,
                logged_date=effective_date,
                amount=rule.amount,
                message=f"Logged ₹{rule.amount:.2f} income for '{rule.title}'.",
            )

        category = await CashflowService._resolve_or_create_category(
            session, user_id, rule.category_id, rule.category_name
        )
        expense_mode = rule.payment_mode if rule.payment_mode in ("cash", "card", "upi") else "upi"
        expense = Expense(
            user_id=user_id,
            title=rule.title[:50],
            category_id=category.id,
            amount=rule.amount,
            expense_date=effective_date,
            payment_mode=expense_mode,
            notes=f"Recurring {rule.frequency} bill (day {rule.due_day})",
        )
        session.add(expense)
        profile.current_balance = (profile.current_balance or Decimal("0.00")) - rule.amount
        rule.last_logged_date = effective_date
        await session.commit()
        await session.refresh(expense)
        return RecurringLogResult(
            rule_id=rule.id,
            rule_type="expense",
            logged_record_id=expense.id,
            logged_date=effective_date,
            amount=rule.amount,
            message=f"Logged ₹{rule.amount:.2f} expense for '{rule.title}'.",
        )

    @staticmethod
    async def get_summary(
        session: AsyncSession,
        user_id: uuid.UUID,
        today: Optional[date] = None,
    ) -> CashflowSummary:
        ref_today = today or date.today()
        first_of_month = ref_today.replace(day=1)
        if first_of_month.month == 12:
            next_month = date(first_of_month.year + 1, 1, 1)
        else:
            next_month = date(first_of_month.year, first_of_month.month + 1, 1)

        profile = await CashflowService.get_or_create_profile(session, user_id)

        income_stmt = select(func.coalesce(func.sum(Income.amount), Decimal("0.00"))).where(
            and_(
                Income.user_id == user_id,
                Income.income_date >= first_of_month,
                Income.income_date < next_month,
            )
        )
        total_income_month = (await session.execute(income_stmt)).scalar_one()

        expense_stmt = select(func.coalesce(func.sum(Expense.amount), Decimal("0.00"))).where(
            and_(
                Expense.user_id == user_id,
                Expense.expense_date >= first_of_month,
                Expense.expense_date < next_month,
            )
        )
        total_expense_month = (await session.execute(expense_stmt)).scalar_one()

        net_cashflow = total_income_month - total_expense_month
        if total_income_month > 0:
            savings_rate = round(float((net_cashflow / total_income_month) * 100), 1)
        else:
            savings_rate = 0.0

        # 30-day trailing average daily burn for realistic runway calculation
        thirty_days_ago = ref_today - timedelta(days=29)
        burn_30d_stmt = select(func.coalesce(func.sum(Expense.amount), Decimal("0.00"))).where(
            and_(
                Expense.user_id == user_id,
                Expense.expense_date >= thirty_days_ago,
                Expense.expense_date <= ref_today,
            )
        )
        burn_30d = (await session.execute(burn_30d_stmt)).scalar_one()
        avg_daily_burn = (burn_30d / Decimal("30")).quantize(Decimal("0.01"))

        current_bal = profile.current_balance or Decimal("0.00")
        if current_bal <= 0:
            runway_days = 0
        elif avg_daily_burn > 0:
            runway_days = int(current_bal / avg_daily_burn)
        else:
            runway_days = None

        # Active recurring rules
        rules_stmt = select(RecurringRule).where(
            and_(RecurringRule.user_id == user_id, RecurringRule.is_active.is_(True))
        )
        rules = (await session.execute(rules_stmt)).scalars().all()

        rec_inc_monthly = Decimal("0.00")
        rec_exp_monthly = Decimal("0.00")
        upcoming_bills_7d = Decimal("0.00")
        upcoming_bills_count = 0
        upcoming_obligations: List[UpcomingObligationItem] = []

        for r in rules:
            norm = _monthly_normalized_amount(r.amount, r.frequency)
            days_due = _days_until_due(r.due_day, ref_today)
            if r.rule_type == "income":
                rec_inc_monthly += norm
            else:
                rec_exp_monthly += norm
                if days_due <= 7:
                    upcoming_bills_7d += r.amount
                    upcoming_bills_count += 1
            if days_due <= 14:
                upcoming_obligations.append(
                    UpcomingObligationItem(
                        id=r.id,
                        title=r.title,
                        rule_type=r.rule_type,
                        amount=r.amount,
                        due_day=r.due_day,
                        days_until_due=days_due,
                        category_name=r.category_name,
                    )
                )

        upcoming_obligations.sort(key=lambda item: item.days_until_due)

        ef_target = profile.emergency_fund_target or Decimal("0.00")
        ef_progress = (
            min(100.0, round(float((max(Decimal("0.00"), current_bal) / ef_target) * 100), 1))
            if ef_target > 0
            else 0.0
        )

        low_threshold = profile.low_balance_threshold if profile.low_balance_threshold is not None else Decimal("2000.00")
        is_low_balance_risk = current_bal < low_threshold or (
            (current_bal - upcoming_bills_7d) < low_threshold and upcoming_bills_7d > 0
        )

        return CashflowSummary(
            current_balance=current_bal,
            monthly_income_target=profile.monthly_income_target,
            emergency_fund_target=ef_target,
            low_balance_threshold=low_threshold,
            total_income_current_month=total_income_month,
            total_expense_current_month=total_expense_month,
            net_cashflow_current_month=net_cashflow,
            savings_rate_percent=savings_rate,
            recurring_income_monthly=rec_inc_monthly,
            recurring_expense_monthly=rec_exp_monthly,
            net_recurring_monthly=rec_inc_monthly - rec_exp_monthly,
            avg_daily_burn=avg_daily_burn,
            estimated_runway_days=runway_days,
            upcoming_bills_7d=upcoming_bills_7d,
            upcoming_bills_count=upcoming_bills_count,
            emergency_fund_progress_percent=ef_progress,
            is_low_balance_risk=is_low_balance_risk,
            upcoming_obligations=upcoming_obligations[:6],
        )

    @staticmethod
    def _rule_triggers_on_date(rule: RecurringRule, target_date: date, ref_today: date, offset: int) -> bool:
        freq = (rule.frequency or "monthly").lower()
        if freq == "weekly":
            next_due_offset = _days_until_due(rule.due_day, ref_today)
            return offset >= next_due_offset and (offset - next_due_offset) % 7 == 0
        if freq == "yearly":
            last_day = calendar.monthrange(target_date.year, target_date.month)[1]
            eff_day = min(rule.due_day, last_day)
            return target_date.month == ref_today.month and target_date.day == eff_day
        # Default: monthly
        last_day = calendar.monthrange(target_date.year, target_date.month)[1]
        eff_day = min(rule.due_day, last_day)
        return target_date.day == eff_day

    @staticmethod
    async def get_projection(
        session: AsyncSession,
        user_id: uuid.UUID,
        days: int = 30,
        income_drop_pct: float = 0.0,
        extra_monthly_emi: Decimal = Decimal("0.00"),
        today: Optional[date] = None,
    ) -> CashflowProjectionResponse:
        """
        Simulates day-by-day liquid balance over the next `days` days by combining:
        starting balance + scheduled recurring inflows - scheduled recurring bills - variable daily burn,
        with optional What-If stress-test shocks (income drop % and extra monthly EMI).
        """
        ref_today = today or date.today()
        horizon = max(7, min(90, days))
        drop_factor = Decimal(str(max(0.0, min(90.0, income_drop_pct)) / 100.0))
        emi_amount = max(Decimal("0.00"), extra_monthly_emi)

        profile = await CashflowService.get_or_create_profile(session, user_id)
        starting_balance = profile.current_balance or Decimal("0.00")
        low_threshold = profile.low_balance_threshold if profile.low_balance_threshold is not None else Decimal("2000.00")

        # 30-day trailing expenses to estimate discretionary/variable burn
        thirty_days_ago = ref_today - timedelta(days=29)
        burn_30d_stmt = select(func.coalesce(func.sum(Expense.amount), Decimal("0.00"))).where(
            and_(
                Expense.user_id == user_id,
                Expense.expense_date >= thirty_days_ago,
                Expense.expense_date <= ref_today,
            )
        )
        burn_30d = (await session.execute(burn_30d_stmt)).scalar_one()

        rules_stmt = select(RecurringRule).where(
            and_(RecurringRule.user_id == user_id, RecurringRule.is_active.is_(True))
        )
        rules = list((await session.execute(rules_stmt)).scalars().all())

        rec_exp_monthly = sum(
            (_monthly_normalized_amount(r.amount, r.frequency) for r in rules if r.rule_type != "income"),
            Decimal("0.00"),
        )
        # Avoid double-counting fixed recurring bills already modeled via RecurringRule
        variable_30d = max(Decimal("0.00"), burn_30d - rec_exp_monthly)
        if burn_30d > 0 and variable_30d == Decimal("0.00"):
            variable_daily_burn = (burn_30d / Decimal("30") * Decimal("0.35")).quantize(Decimal("0.01"))
        else:
            variable_daily_burn = (variable_30d / Decimal("30")).quantize(Decimal("0.01"))

        running_balance = starting_balance
        lowest_balance = starting_balance
        lowest_balance_date = ref_today.isoformat()
        lowest_offset = 0

        total_inflow = Decimal("0.00")
        total_outflow = Decimal("0.00")
        crunch_days_count = 0
        first_crunch_date: Optional[str] = None
        first_negative_date: Optional[str] = None
        first_crunch_reason: Optional[str] = None

        timeline: List[ProjectionDayPoint] = []

        for offset in range(horizon):
            current_date = ref_today + timedelta(days=offset)
            day_inflow = Decimal("0.00")
            day_outflow = Decimal("0.00")
            day_burn = variable_daily_burn if offset > 0 else Decimal("0.00")
            events: List[ProjectionEventItem] = []

            for rule in rules:
                if CashflowService._rule_triggers_on_date(rule, current_date, ref_today, offset):
                    # An occurrence already logged on this date is included in the current balance.
                    if rule.last_logged_date == current_date:
                        continue
                    if rule.rule_type == "income":
                        adj_amt = (rule.amount * (Decimal("1.00") - drop_factor)).quantize(Decimal("0.01"))
                        day_inflow += adj_amt
                        events.append(
                            ProjectionEventItem(title=rule.title, rule_type="income", amount=adj_amt, rule_id=rule.id)
                        )
                    else:
                        day_outflow += rule.amount
                        events.append(
                            ProjectionEventItem(title=rule.title, rule_type="expense", amount=rule.amount, rule_id=rule.id)
                        )

            # Stress-test new EMI hits on day 5 and every 30 days thereafter
            if emi_amount > 0 and (offset == min(4, horizon - 1) or (offset > 4 and (offset - 4) % 30 == 0)):
                day_outflow += emi_amount
                events.append(
                    ProjectionEventItem(
                        title="Simulated New EMI",
                        rule_type="stress_test",
                        amount=emi_amount,
                    )
                )

            running_balance = (running_balance + day_inflow - day_outflow - day_burn).quantize(Decimal("0.01"))
            total_inflow += day_inflow
            total_outflow += day_outflow + day_burn

            is_crunch = running_balance < low_threshold
            if is_crunch:
                crunch_days_count += 1
                if first_crunch_date is None:
                    first_crunch_date = current_date.isoformat()
                    exp_events = [e.title for e in events if e.rule_type != "income"]
                    first_crunch_reason = exp_events[0] if exp_events else "daily spending pace"
            if running_balance < Decimal("0.00") and first_negative_date is None:
                first_negative_date = current_date.isoformat()

            if running_balance < lowest_balance:
                lowest_balance = running_balance
                lowest_balance_date = current_date.isoformat()
                lowest_offset = offset

            timeline.append(
                ProjectionDayPoint(
                    date=current_date.isoformat(),
                    label=current_date.strftime("%d %b"),
                    projected_balance=running_balance,
                    scheduled_inflow=day_inflow,
                    scheduled_outflow=day_outflow,
                    variable_burn=day_burn,
                    is_crunch=is_crunch,
                    events=events,
                )
            )

        # Safe-to-Spend Today keeps projected lowest balance at or above low_threshold
        if lowest_balance >= low_threshold:
            headroom = lowest_balance - low_threshold
            safe_to_spend_today = (variable_daily_burn + (headroom / Decimal(str(horizon)))).quantize(
                Decimal("0.01")
            )
        else:
            deficit = low_threshold - lowest_balance
            days_to_dip = max(1, lowest_offset or 1)
            safe_to_spend_today = max(
                Decimal("0.00"),
                (variable_daily_burn - (deficit / Decimal(str(days_to_dip)))).quantize(Decimal("0.01")),
            )

        has_cash_crunch = crunch_days_count > 0
        if first_negative_date:
            crunch_summary = (
                f"Cash-Crunch Alert: Projected balance turns negative (₹{lowest_balance:,.0f}) by "
                f"{lowest_balance_date}. Keep daily spend ≤ ₹{safe_to_spend_today:,.0f}/day."
            )
        elif has_cash_crunch:
            reason_txt = f" around {first_crunch_reason}" if first_crunch_reason else ""
            crunch_summary = (
                f"Buffer Warning: Balance dips below ₹{low_threshold:,.0f} on {first_crunch_date}"
                f"{reason_txt} (low of ₹{lowest_balance:,.0f}). Safe daily cap: ₹{safe_to_spend_today:,.0f}."
            )
        else:
            crunch_summary = (
                f"Healthy Cash Flow: Balance stays above ₹{low_threshold:,.0f} across all {horizon} days "
                f"(lowest ₹{lowest_balance:,.0f}). Safe-to-spend today: ₹{safe_to_spend_today:,.0f}."
            )

        return CashflowProjectionResponse(
            horizon_days=horizon,
            starting_balance=starting_balance,
            ending_balance=running_balance,
            lowest_balance=lowest_balance,
            lowest_balance_date=lowest_balance_date,
            low_balance_threshold=low_threshold,
            variable_daily_burn=variable_daily_burn,
            safe_to_spend_today=safe_to_spend_today,
            total_projected_inflow=total_inflow.quantize(Decimal("0.01")),
            total_projected_outflow=total_outflow.quantize(Decimal("0.01")),
            has_cash_crunch=has_cash_crunch,
            crunch_days_count=crunch_days_count,
            first_crunch_date=first_crunch_date,
            first_negative_date=first_negative_date,
            crunch_summary=crunch_summary,
            income_drop_pct=round(float(income_drop_pct), 1),
            extra_monthly_emi=emi_amount.quantize(Decimal("0.01")),
            timeline=timeline,
        )
