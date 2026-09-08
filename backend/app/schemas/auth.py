import re
import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator


DISPOSABLE_EMAIL_DOMAINS = {
    # Common disposable / temporary email domains
    "mailinator.com", "tempmail.com", "temp-mail.org", "10minutemail.com",
    "10minutemail.net", "guerrillamail.com", "guerrillamail.net", "guerrillamail.org",
    "throwawaymail.com", "fakeinbox.com", "sharklasers.com", "yopmail.com",
    "yopmail.fr", "yopmail.net", "dispostable.com", "trashmail.com",
    "trashmail.net", "trashmail.org", "getairmail.com", "mohmal.com",
    "fakemailgenerator.com", "crazymailing.com", "generator.email",
    "emailondeck.com", "maildrop.cc", "dropmail.me", "nada.ltd",
    "inboxkitten.com", "getnada.com", "mytemp.email", "tempinbox.com",
    "disposablemail.com", "burnermail.io", "tempail.com", "trash-mail.com",
    "mohmal.in", "tmail.ws", "tempmailaddress.com", "throwawayemailaddress.com",
}


class SendRegistrationOtpRequest(BaseModel):
    email: EmailStr = Field(..., description="User email address")
    full_name: Optional[str] = Field(None, max_length=100, description="Full display name")

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        if isinstance(v, str):
            clean = v.strip().lower()
            if "@" in clean:
                domain = clean.split("@", 1)[1]
                if "." not in domain or len(domain.split(".")[-1]) < 2:
                    raise ValueError("Please provide a valid email domain (e.g. user@example.com).")
                if domain in DISPOSABLE_EMAIL_DOMAINS or any(domain.endswith(f".{d}") for d in DISPOSABLE_EMAIL_DOMAINS):
                    raise ValueError("Temporary or disposable email addresses are not allowed. Please use a valid personal or work email.")
            return clean
        return v


class RegisterRequest(BaseModel):
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., min_length=8, max_length=128, description="Account password (min 8 characters)")
    full_name: Optional[str] = Field(None, max_length=100, description="Full display name")
    otp_code: Optional[str] = Field(None, min_length=6, max_length=6, description="6-digit email verification OTP code")

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        if isinstance(v, str):
            clean = v.strip().lower()
            if "@" in clean:
                domain = clean.split("@", 1)[1]
                if "." not in domain or len(domain.split(".")[-1]) < 2:
                    raise ValueError("Please provide a valid email domain (e.g. user@example.com).")
                if domain in DISPOSABLE_EMAIL_DOMAINS or any(domain.endswith(f".{d}") for d in DISPOSABLE_EMAIL_DOMAINS):
                    raise ValueError("Temporary or disposable email addresses are not allowed. Please use a valid personal or work email.")
            return clean
        return v

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        return v


class LoginRequest(BaseModel):
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., min_length=1, description="Account password")

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        if isinstance(v, str):
            return v.strip().lower()
        return v


class GoogleAuthRequest(BaseModel):
    credential: Optional[str] = Field(None, description="Google OAuth 2.0 / OpenID Connect ID Token")
    id_token: Optional[str] = Field(None, description="Alias for Google ID Token")

    @model_validator(mode="after")
    def ensure_token(self) -> "GoogleAuthRequest":
        token = self.credential or self.id_token
        if not token:
            raise ValueError("Google ID token is required")
        if not self.credential:
            self.credential = token
        return self


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    full_name: Optional[str] = None
    is_verified: bool
    has_password: bool = True
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = Field(..., description="Token validity in seconds")
    user: UserResponse


class ForgotPasswordRequest(BaseModel):
    email: EmailStr = Field(..., description="Registered account email")

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        if isinstance(v, str):
            return v.strip().lower()
        return v


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=10, description="Password reset verification token")
    new_password: str = Field(..., min_length=8, max_length=128, description="New password")

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        return v


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1, description="Current password")
    new_password: str = Field(..., min_length=8, max_length=128, description="New password")

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("New password must be at least 8 characters long")
        return v


class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(None, max_length=100, description="Updated display name")


class VerifyEmailRequest(BaseModel):
    token: Optional[str] = Field(None, description="Email verification link token")
    code: Optional[str] = Field(None, min_length=6, max_length=6, description="6-digit email verification OTP code")

    @model_validator(mode="after")
    def ensure_token_or_code(self) -> "VerifyEmailRequest":
        if not self.token and not self.code:
            raise ValueError("Either verification token or 6-digit verification code is required.")
        return self


class ResendVerificationRequest(BaseModel):
    email: Optional[EmailStr] = Field(None, description="Registered account email (optional if authenticated)")

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, v: Optional[str]) -> Optional[str]:
        if isinstance(v, str) and v.strip():
            return v.strip().lower()
        return v



class SessionResponse(BaseModel):
    id: uuid.UUID
    user_agent: Optional[str] = None
    ip_address: Optional[str] = None
    created_at: datetime
    expires_at: datetime
    is_current: bool = False

    model_config = {"from_attributes": True}
