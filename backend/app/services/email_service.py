import html
import logging
from email.header import Header
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.utils import formataddr, formatdate, make_msgid
from typing import Optional

import aiosmtplib

from app.core.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    """
    Asynchronous email delivery service using SMTP (Resend / standard SMTP).
    """

    @classmethod
    async def send_email(
        cls,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
    ) -> bool:
        """
        Sends an HTML & plain text multipart email asynchronously.
        If SMTP_PASSWORD is not configured, logs the message safely without throwing.
        """
        if not settings.SMTP_PASSWORD or not settings.SMTP_PASSWORD.strip():
            logger.warning(
                f"[Email Dev Mode] SMTP_PASSWORD not configured. Email to <{to_email}> skipped. Subject: {subject}"
            )
            return False

        try:
            plain_body = text_content or "Please view this email in an HTML-compatible email client."

            # If using Resend (host is smtp.resend.com or API key starts with 're_'),
            # deliver via Resend's HTTPS REST API. This completely bypasses cloud host
            # outbound SMTP port blocks (such as Render blocking port 587/25).
            is_resend = (
                settings.SMTP_HOST == "smtp.resend.com"
                or (settings.SMTP_PASSWORD and settings.SMTP_PASSWORD.strip().startswith("re_"))
            )

            if is_resend:
                import httpx

                from_addr = (
                    f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL}>"
                    if settings.SMTP_FROM_NAME
                    else settings.SMTP_FROM_EMAIL
                )
                headers = {
                    "Authorization": f"Bearer {settings.SMTP_PASSWORD.strip()}",
                    "Content-Type": "application/json",
                }
                api_payload = {
                    "from": from_addr,
                    "to": [to_email],
                    "subject": subject,
                    "html": html_content,
                    "text": plain_body,
                }
                async with httpx.AsyncClient(timeout=15.0) as client:
                    resp = await client.post("https://api.resend.com/emails", headers=headers, json=api_payload)
                    if resp.status_code in (200, 201):
                        logger.info(f"[Email Success] Sent '{subject}' to <{to_email}> via Resend HTTPS API")
                        return True
                    else:
                        logger.error(
                            f"[Email Error] Resend HTTPS API returned status {resp.status_code}: {resp.text}"
                        )
                        return False

            # Standard SMTP delivery (e.g. Gmail SMTP, local development, custom SMTP server)
            message = MIMEMultipart("alternative")
            message["Subject"] = Header(subject, "utf-8")
            message["From"] = formataddr((str(Header(settings.SMTP_FROM_NAME, "utf-8")), settings.SMTP_FROM_EMAIL))
            message["To"] = to_email
            message["Date"] = formatdate(localtime=True)
            message["Message-ID"] = make_msgid(domain=settings.SMTP_FROM_EMAIL.split("@")[-1] if "@" in settings.SMTP_FROM_EMAIL else "fintrack.app")

            message.attach(MIMEText(plain_body, "plain", "utf-8"))
            message.attach(MIMEText(html_content, "html", "utf-8"))

            await aiosmtplib.send(
                message,
                hostname=settings.SMTP_HOST,
                port=settings.SMTP_PORT,
                username=settings.SMTP_USER,
                password=settings.SMTP_PASSWORD.strip(),
                start_tls=settings.SMTP_STARTTLS and not settings.SMTP_SSL,
                use_tls=settings.SMTP_SSL,
                timeout=15.0,
            )

            logger.info(f"[Email Success] Sent '{subject}' to <{to_email}> via {settings.SMTP_HOST}")
            return True

        except Exception as exc:
            logger.error(f"[Email Error] Failed to send email to <{to_email}>: {exc}", exc_info=True)
            return False

    @staticmethod
    def _render_email_shell(
        *,
        page_title: str,
        header_kicker: str,
        greeting: str,
        intro_html: str,
        action_label: str,
        action_url: str,
        notice_html: str,
        middle_html: str = "",
    ) -> str:
        """
        Renders a cohesive, email-client-compatible FinTrack HTML template matching
        the Calm Financial Cockpit identity across Gmail, Outlook, and Apple Mail.
        """
        safe_title = html.escape(page_title)
        safe_kicker = html.escape(header_kicker)
        safe_url = html.escape(action_url, quote=True)
        safe_label = html.escape(action_label)

        return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>{safe_title}</title>
</head>
<body style="margin:0;padding:0;background-color:#F6F3EC;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#14191F;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F6F3EC;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#FFFDF9;border:1px solid #DDD6C7;border-radius:20px;overflow:hidden;">
          <!-- Saffron Top Accent Rule -->
          <tr>
            <td style="height:4px;background-color:#D96B27;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Editorial Cockpit Banner -->
          <tr>
            <td style="background-color:#14191F;padding:32px 32px 28px 32px;border-bottom:1px solid #242B36;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td valign="middle" style="width:36px;height:36px;background-color:#D96B27;border-radius:10px;text-align:center;vertical-align:middle;font-family:Georgia,'Times New Roman',serif;font-size:17px;font-weight:700;color:#FFFDF9;letter-spacing:-0.5px;">
                          F
                        </td>
                        <td valign="middle" style="padding-left:12px;">
                          <div style="font-family:Georgia,'Times New Roman',serif;font-size:23px;font-weight:700;color:#FFFDF9;letter-spacing:-0.4px;line-height:1.1;">
                            FinTrack
                          </div>
                          <div style="font-size:11px;font-weight:600;color:#A0998C;letter-spacing:0.4px;margin-top:3px;">
                            AI Financial Health &amp; Cash-Flow Copilot
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle" style="padding-left:12px;">
                    <span style="display:inline-block;padding:5px 10px;border-radius:999px;background-color:#1E2530;border:1px solid #2E3744;color:#FA7F35;font-size:10px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;white-space:nowrap;">
                      {safe_kicker}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:36px 32px 28px 32px;">
              <h1 style="margin:0 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:600;color:#14191F;line-height:1.3;letter-spacing:-0.3px;">
                {greeting}
              </h1>
              <p style="margin:0 0 24px 0;font-size:15px;line-height:1.65;color:#524C42;">
                {intro_html}
              </p>

              {middle_html}

              <!-- Primary Action Button -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:28px 0;">
                <tr>
                  <td align="center">
                    <a href="{safe_url}" target="_blank" style="display:inline-block;background-color:#D96B27;color:#FFFDF9;font-size:14px;font-weight:700;text-decoration:none;padding:14px 30px;border-radius:12px;letter-spacing:0.2px;">
                      {safe_label}
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Security Notice -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F6F3EC;border:1px solid #DDD6C7;border-left:4px solid #D96B27;border-radius:10px;margin-bottom:24px;">
                <tr>
                  <td style="padding:14px 18px;font-size:13px;line-height:1.55;color:#524C42;">
                    {notice_html}
                  </td>
                </tr>
              </table>

              <!-- Fallback Link -->
              <p style="margin:0;font-size:12px;line-height:1.6;color:#6B6458;word-break:break-all;">
                If the button above does not work, copy and paste this secure link into your browser:<br>
                <a href="{safe_url}" style="color:#D96B27;text-decoration:underline;">{safe_url}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px;background-color:#F6F3EC;border-top:1px solid #DDD6C7;text-align:center;font-size:11px;line-height:1.6;color:#6B6458;">
              <strong style="color:#14191F;">FinTrack</strong> &middot; AI Financial Health &amp; Cash-Flow Copilot<br>
              This is an automated security message. Please do not reply directly to this email.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""

    @classmethod
    async def send_password_reset_email(
        cls,
        to_email: str,
        reset_token: str,
        user_name: Optional[str] = None,
    ) -> bool:
        """
        Constructs and delivers a styled password reset email.
        """
        frontend_base = settings.FRONTEND_URL.rstrip("/")
        reset_link = f"{frontend_base}/reset-password?token={reset_token}"
        greeting_name = user_name.strip() if user_name and user_name.strip() else "FinTrack User"
        safe_greeting_name = html.escape(greeting_name)

        subject = "Reset Your FinTrack Password"

        plain_text = f"""Hello {greeting_name},

We received a request to reset the password for your FinTrack account (AI Financial Health & Cash-Flow Copilot).

Please use the secure link below to set a new password:
{reset_link}

This link is valid for {settings.RESET_TOKEN_EXPIRE_MINUTES} minutes.

If you did not request this password reset, you can safely ignore this email — your account remains secure.

Best regards,
The FinTrack Team
"""

        html_body = cls._render_email_shell(
            page_title="Reset Your FinTrack Password",
            header_kicker="Password Reset",
            greeting=f"Hello {safe_greeting_name},",
            intro_html=(
                "We received a request to reset the password for your <strong style=\"color:#14191F;\">FinTrack</strong> "
                "account. Use the button below to choose a new, secure password and return to your financial cockpit."
            ),
            action_label="Reset Password",
            action_url=reset_link,
            notice_html=(
                f"<strong style=\"color:#14191F;\">Security Notice:</strong> This link expires in "
                f"<strong style=\"color:#14191F;\">{settings.RESET_TOKEN_EXPIRE_MINUTES} minutes</strong>. "
                "If you did not request a password reset, you can safely ignore this email — your account remains protected."
            ),
        )

        return await cls.send_email(
            to_email=to_email,
            subject=subject,
            html_content=html_body,
            text_content=plain_text,
        )

    @classmethod
    async def send_verification_email(
        cls,
        to_email: str,
        verification_token: str,
        otp_code: Optional[str] = None,
        user_name: Optional[str] = None,
    ) -> bool:
        """
        Constructs and delivers an email verification message with both 1-click link and 6-digit OTP code.
        """
        frontend_base = settings.FRONTEND_URL.rstrip("/")
        verify_link = f"{frontend_base}/verify-email?token={verification_token}"
        greeting_name = user_name.strip() if user_name and user_name.strip() else "FinTrack User"
        safe_greeting_name = html.escape(greeting_name)

        subject = "Verify Your FinTrack Email Address"

        otp_text_section = f"\nYour 6-Digit Verification Code: {otp_code}\n" if otp_code else ""

        plain_text = f"""Hello {greeting_name},

Welcome to FinTrack (AI Financial Health & Cash-Flow Copilot)! Please verify your email address to complete your registration and secure your account.
{otp_text_section}
You can verify your email by entering the 6-digit code above or by clicking the link below:
{verify_link}

This verification code and link will expire in {settings.VERIFICATION_TOKEN_EXPIRE_HOURS} hours.

If you did not create a FinTrack account, please ignore this email.

Best regards,
The FinTrack Team
"""

        safe_otp = html.escape(otp_code) if otp_code else ""
        otp_html_section = f"""
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F6F3EC;border:1px dashed #D96B27;border-radius:14px;margin:0 0 24px 0;">
                <tr>
                  <td align="center" style="padding:20px 16px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#6B6458;margin-bottom:8px;">
                      6-Digit Verification Code
                    </div>
                    <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#14191F;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;">
                      {safe_otp}
                    </div>
                  </td>
                </tr>
              </table>
""" if otp_code else ""

        html_body = cls._render_email_shell(
            page_title="Verify Your FinTrack Email",
            header_kicker="Email Verification",
            greeting=f"Welcome to FinTrack, {safe_greeting_name}.",
            intro_html=(
                "Thank you for creating your <strong style=\"color:#14191F;\">FinTrack</strong> account. "
                "Enter the 6-digit verification code below or use the button to verify your email address and activate your cockpit."
            ),
            middle_html=otp_html_section,
            action_label="Verify My Email",
            action_url=verify_link,
            notice_html=(
                f"<strong style=\"color:#14191F;\">Note:</strong> This verification code and link remain valid for "
                f"<strong style=\"color:#14191F;\">{settings.VERIFICATION_TOKEN_EXPIRE_HOURS} hours</strong>. "
                "If you did not sign up for FinTrack, you can safely ignore this email."
            ),
        )
        if not settings.SMTP_PASSWORD or not settings.SMTP_PASSWORD.strip():
            logger.info(
                f"[Email Dev Mode] Verification code for <{to_email}>: OTP={otp_code or 'N/A'}, Link={verify_link}"
            )

        return await cls.send_email(
            to_email=to_email,
            subject=subject,
            html_content=html_body,
            text_content=plain_text,
        )
