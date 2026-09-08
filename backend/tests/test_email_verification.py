import uuid
import pytest
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.pool import NullPool
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

from app.core.config import settings
from app.models.email_verification import EmailVerificationToken
from app.models.user import User
from app.services.auth_service import AuthService
from app.services.email_service import EmailService


@pytest.mark.asyncio
async def test_pre_registration_otp_flow_zero_fake_users_in_db(client: AsyncClient):
    """
    Validates that:
    1. Requesting an OTP does NOT insert any User into the database (prevents ghost/fake accounts).
    2. Registering with an invalid OTP fails and does NOT create a User in the database.
    3. Registering with the valid OTP successfully creates a verified User account directly in the database.
    """
    unique_email = f"prereg_{uuid.uuid4().hex[:8]}@fintrack.app"
    test_engine = create_async_engine(settings.test_database_url, poolclass=NullPool)
    session_factory = async_sessionmaker(test_engine, class_=AsyncSession, expire_on_commit=False)

    # 1. Send pre-registration OTP
    otp_res = await client.post(
        "/api/v1/auth/send-registration-otp",
        json={"email": unique_email, "full_name": "Pre-Reg User"},
    )
    assert otp_res.status_code == 200
    assert otp_res.json()["data"]["email_sent"] is True

    # 2. Verify: NO User record exists in the database
    async with session_factory() as session:
        user_res = await session.execute(select(User).where(User.email == unique_email.lower()))
        assert user_res.scalar_one_or_none() is None

        # Fetch the generated OTP token record
        token_res = await session.execute(
            select(EmailVerificationToken).where(
                EmailVerificationToken.email == unique_email.lower(),
                EmailVerificationToken.used_at.is_(None),
            )
        )
        tokens = token_res.scalars().all()
        assert len(tokens) >= 1

        # Generate a known valid OTP for testing registration
        raw_token, otp_code = await AuthService.send_registration_otp(session, unique_email, "Pre-Reg User")

    # 3. Attempt registration with wrong OTP code -> MUST fail and NOT create User
    bad_reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": unique_email,
            "password": "ValidPassword123!",
            "full_name": "Pre-Reg User",
            "otp_code": "000000",
        },
    )
    assert bad_reg_res.status_code == 400
    assert "Invalid or expired" in bad_reg_res.json()["error"]["message"]

    async with session_factory() as session:
        user_res = await session.execute(select(User).where(User.email == unique_email.lower()))
        assert user_res.scalar_one_or_none() is None

    # 4. Attempt registration with valid OTP code -> MUST succeed with is_verified=True
    good_reg_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": unique_email,
            "password": "ValidPassword123!",
            "full_name": "Pre-Reg User",
            "otp_code": otp_code,
        },
    )
    assert good_reg_res.status_code == 201
    user_data = good_reg_res.json()["data"]["user"]
    assert user_data["email"] == unique_email.lower()
    assert user_data["is_verified"] is True

    # 5. Check database state
    async with session_factory() as session:
        user_res = await session.execute(select(User).where(User.email == unique_email.lower()))
        db_user = user_res.scalar_one_or_none()
        assert db_user is not None
        assert db_user.is_verified is True

    await test_engine.dispose()


@pytest.mark.asyncio
async def test_email_verification_flow(client: AsyncClient):
    unique_email = f"verify_{uuid.uuid4().hex[:8]}@fintrack.app"
    payload = {
        "email": unique_email,
        "password": "VerifyPassword123!",
        "full_name": "Verification User",
    }

    # 1. Register user
    reg_res = await client.post("/api/v1/auth/register", json=payload)
    assert reg_res.status_code == 201
    user_data = reg_res.json()["data"]["user"]
    assert user_data["is_verified"] is False

    # 2. Check token exists in database & create a known verification token
    test_engine = create_async_engine(settings.test_database_url, poolclass=NullPool)
    session_factory = async_sessionmaker(test_engine, class_=AsyncSession, expire_on_commit=False)

    async with session_factory() as session:
        user_res = await session.execute(select(User).where(User.email == unique_email.lower()))
        user = user_res.scalar_one()

        token_res = await session.execute(
            select(EmailVerificationToken).where(
                EmailVerificationToken.user_id == user.id,
                EmailVerificationToken.used_at.is_(None),
            )
        )
        token_records = token_res.scalars().all()
        assert len(token_records) >= 1

        # Create a fresh token pair (link token and 6-digit OTP code)
        raw_token, otp_code = await AuthService.create_email_verification(session, user.id, user.email)
        await session.commit()

    # 3. Attempt verification with an invalid token
    bad_res = await client.post("/api/v1/auth/verify-email", json={"token": "invalid_fake_token_1234567890"})
    assert bad_res.status_code == 400
    assert "Invalid or expired" in bad_res.json()["error"]["message"]

    # 4. Verify with correct link token
    verify_res = await client.post("/api/v1/auth/verify-email", json={"token": raw_token})
    assert verify_res.status_code == 200
    assert verify_res.json()["data"]["is_verified"] is True

    # 5. Check database state
    async with session_factory() as session:
        user_res = await session.execute(select(User).where(User.id == user.id))
        user_updated = user_res.scalar_one()
        assert user_updated.is_verified is True

    # 6. Reusing same token fails
    reuse_res = await client.post("/api/v1/auth/verify-email", json={"token": raw_token})
    assert reuse_res.status_code == 400

    await test_engine.dispose()


@pytest.mark.asyncio
async def test_email_verification_with_6_digit_otp(client: AsyncClient):
    unique_email = f"otpverify_{uuid.uuid4().hex[:8]}@fintrack.app"
    payload = {
        "email": unique_email,
        "password": "VerifyPassword123!",
        "full_name": "OTP User",
    }
    await client.post("/api/v1/auth/register", json=payload)

    test_engine = create_async_engine(settings.test_database_url, poolclass=NullPool)
    session_factory = async_sessionmaker(test_engine, class_=AsyncSession, expire_on_commit=False)

    async with session_factory() as session:
        user_res = await session.execute(select(User).where(User.email == unique_email.lower()))
        user = user_res.scalar_one()
        raw_token, otp_code = await AuthService.create_email_verification(session, user.id, user.email)
        await session.commit()

    # Verify using 6-digit code
    verify_res = await client.post("/api/v1/auth/verify-email", json={"code": otp_code})
    assert verify_res.status_code == 200
    assert verify_res.json()["data"]["is_verified"] is True

    await test_engine.dispose()


@pytest.mark.asyncio
async def test_disposable_fake_email_rejected(client: AsyncClient):
    disposable_emails = [
        "spammer@mailinator.com",
        "fakeuser@tempmail.com",
        "bot123@10minutemail.com",
        "throwaway@guerrillamail.com",
        "test@fakeinbox.com",
    ]

    for fake_email in disposable_emails:
        payload = {
            "email": fake_email,
            "password": "ValidPassword123!",
            "full_name": "Fake User",
        }
        res = await client.post("/api/v1/auth/register", json=payload)
        assert res.status_code == 422
        err_msg = res.json()["error"]["message"]
        assert "disposable" in err_msg.lower() or "not allowed" in err_msg.lower()


@pytest.mark.asyncio
async def test_resend_verification_endpoint(client: AsyncClient):
    unique_email = f"resend_{uuid.uuid4().hex[:8]}@fintrack.app"
    payload = {
        "email": unique_email,
        "password": "VerifyPassword123!",
        "full_name": "Resend Test User",
    }
    await client.post("/api/v1/auth/register", json=payload)

    # Resend verification
    resend_res = await client.post("/api/v1/auth/resend-verification", json={"email": unique_email})
    assert resend_res.status_code == 200
    assert resend_res.json()["data"]["email_sent"] is True


@pytest.mark.asyncio
async def test_send_verification_email_dry_run():
    # If SMTP is unconfigured or dummy in test mode, send_verification_email handles it safely without crashing
    result = await EmailService.send_verification_email(
        to_email="test@example.com",
        verification_token="mock_token_abc123",
        otp_code="123456",
        user_name="Test User",
    )
    assert isinstance(result, bool)
