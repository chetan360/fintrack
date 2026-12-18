"""
FinTrack Database Inspection CLI Script
Use this script during viva / demonstration to instantly inspect PostgreSQL tables.
Run:
    python scripts/inspect_db.py
"""

import asyncio
import sys
import logging
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

# Silence SQL query debug logs for clean report printing
logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)

from sqlalchemy import select, func, desc
from app.db.session import async_session_factory
from app.models.user import User
from app.models.category import Category
from app.models.expense import Expense
from app.models.budget import Budget
from app.models.email_verification import EmailVerificationToken


async def inspect_database():
    print("\n" + "=" * 78)
    print("           FINTRACK DATABASE INSPECTION REPORT (PostgreSQL)")
    print("=" * 78)

    async with async_session_factory() as session:
        # 1. Summary Counts
        user_count = (await session.execute(select(func.count(User.id)))).scalar() or 0
        cat_count = (await session.execute(select(func.count(Category.id)))).scalar() or 0
        exp_count = (await session.execute(select(func.count(Expense.id)))).scalar() or 0
        bud_count = (await session.execute(select(func.count(Budget.id)))).scalar() or 0
        otp_count = (await session.execute(select(func.count(EmailVerificationToken.id)))).scalar() or 0

        print(f"\n[METRICS SUMMARY]")
        print(f"  * Total Users:        {user_count}")
        print(f"  * Total Categories:   {cat_count}")
        print(f"  * Total Expenses:     {exp_count}")
        print(f"  * Total Budgets:      {bud_count}")
        print(f"  * Active OTPs/Tokens: {otp_count}")

        # 2. Registered Users
        print(f"\n[REGISTERED USERS ({user_count})]")
        users_stmt = select(User).order_by(desc(User.created_at))
        users = (await session.execute(users_stmt)).scalars().all()

        if not users:
            print("  (No users registered yet)")
        else:
            print(f"  {'EMAIL':<32} | {'FULL NAME':<18} | {'VERIFIED':<8} | {'CREATED AT'}")
            print("  " + "-" * 75)
            for u in users:
                verified_str = "YES" if u.is_verified else "NO"
                name_str = (u.full_name or "N/A")[:18]
                email_str = (u.email or "N/A")[:32]
                created_str = u.created_at.strftime("%Y-%m-%d %H:%M") if u.created_at else "N/A"
                print(f"  {email_str:<32} | {name_str:<18} | {verified_str:<8} | {created_str}")

        # 3. Recent Expenses
        print(f"\n[RECENT 5 EXPENSES]")
        exp_stmt = select(Expense, Category.name.label("category_name")).join(
            Category, Expense.category_id == Category.id
        ).order_by(desc(Expense.expense_date), desc(Expense.created_at)).limit(5)
        expenses_res = (await session.execute(exp_stmt)).all()

        if not expenses_res:
            print("  (No expenses logged yet)")
        else:
            print(f"  {'TITLE':<24} | {'AMOUNT (INR)':<12} | {'CATEGORY':<14} | {'PAYMENT':<8} | {'DATE'}")
            print("  " + "-" * 75)
            for exp, cat_name in expenses_res:
                title_str = (exp.title or "Expense")[:24]
                amt_val = float(exp.amount) if exp.amount is not None else 0.0
                cat_str = (cat_name or "General")[:14]
                pay_str = str(exp.payment_mode or "CASH")[:8]
                date_str = str(exp.expense_date or "N/A")
                print(f"  {title_str:<24} | Rs.{amt_val:<9.2f} | {cat_str:<14} | {pay_str:<8} | {date_str}")

        # 4. Pending / Active OTP Verification Tokens
        print(f"\n[RECENT EMAIL VERIFICATION OTP TOKENS]")
        otp_stmt = select(EmailVerificationToken).order_by(desc(EmailVerificationToken.created_at)).limit(5)
        otps = (await session.execute(otp_stmt)).scalars().all()
        if not otps:
            print("  (No active OTP tokens)")
        else:
            print(f"  {'EMAIL':<30} | {'6-DIGIT OTP':<12} | {'USED':<6} | {'EXPIRES AT'}")
            print("  " + "-" * 70)
            for tok in otps:
                used_str = "YES" if getattr(tok, "used_at", None) else "NO"
                exp_dt = getattr(tok, "expires_at", None)
                exp_str = exp_dt.strftime("%Y-%m-%d %H:%M") if exp_dt else "N/A"
                email_target = str(tok.email or f"User {str(tok.user_id)[:8]}")[:30]
                # Look for token or code
                code_val = str(getattr(tok, "token_hash", None) or getattr(tok, "id", "N/A"))[:12]
                print(f"  {email_target:<30} | {code_val:<12} | {used_str:<6} | {exp_str}")

    print("\n" + "=" * 78 + "\n")


if __name__ == "__main__":
    asyncio.run(inspect_database())
