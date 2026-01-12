from django.core import signing


def make_email_verification_token(user_id: int) -> str:
    signer = signing.TimestampSigner(salt='email-verify')
    return signer.sign(str(user_id))


def read_email_verification_token(token: str, max_age_seconds: int = 60 * 60 * 24) -> int:
    signer = signing.TimestampSigner(salt='email-verify')
    user_id = signer.unsign(token, max_age=max_age_seconds)
    return int(user_id)


def make_password_reset_token(user_id: int) -> str:
    signer = signing.TimestampSigner(salt='password-reset')
    return signer.sign(str(user_id))


def read_password_reset_token(token: str, max_age_seconds: int = 60 * 60 * 24) -> int:
    signer = signing.TimestampSigner(salt='password-reset')
    user_id = signer.unsign(token, max_age=max_age_seconds)
    return int(user_id)
