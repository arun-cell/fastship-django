from django.conf import settings
from django.core.mail import send_mail

from .tokens import make_email_verification_token, make_password_reset_token


def _frontend_url(path: str) -> str:
    base = getattr(settings, 'FRONTEND_URL', 'http://localhost:3000')
    return f"{base.rstrip('/')}/{path.lstrip('/')}"


def send_verification_email(user) -> None:
    token = make_email_verification_token(user.id)
    verify_url = _frontend_url(f"verify-email?token={token}")

    subject = 'Verify your FastShip account'
    message = f"Hi {user.get_full_name() or user.username},\n\nVerify your account: {verify_url}\n"

    send_mail(
        subject=subject,
        message=message,
        from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', None),
        recipient_list=[user.email],
        fail_silently=True,
    )


def send_password_reset_email(user) -> None:
    token = make_password_reset_token(user.id)
    reset_url = _frontend_url(f"reset-password?token={token}")

    subject = 'FastShip password reset'
    message = f"Hi {user.get_full_name() or user.username},\n\nReset your password: {reset_url}\n"

    send_mail(
        subject=subject,
        message=message,
        from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', None),
        recipient_list=[user.email],
        fail_silently=True,
    )
