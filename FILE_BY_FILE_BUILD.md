# File-by-File Build Guide - FastShip Django Backend

Let's build this together step by step! Each step includes the complete code for that file.

---

## Step 1: Project Setup & Configuration Files

### Step 1.1: Create requirements.txt

**File:** `requirements.txt` (at project root)

```txt
# Django Core
Django==6.0.1

# Django REST Framework
djangorestframework==3.15.2
djangorestframework-simplejwt==5.3.1

# CORS and Filtering
django-cors-headers==4.4.0
django-filter==24.3

# Database (PostgreSQL support - optional, SQLite is built-in)
psycopg2-binary==2.9.9

# Environment Variables
python-decouple==3.8

# Async Task Processing
celery==5.3.4
redis==5.0.1

# SMS Notifications
twilio==8.10.0

# File Handling
Pillow==10.4.0
```

---

## Step 2: Django Project Setup

Run these commands:
```bash
# Create virtual environment
python -m venv venv.\venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install Django
pip install django==6.0.1 djangorestframework==3.15.2

# Create project
django-admin startproject fastship backend
cd backend

# Create apps
python manage.py startapp accounts
python manage.py startapp shipments
```

---

## Step 3: Settings Configuration

### Step 3.1: Update fastship/settings.py

**File:** `backend/fastship/settings.py`

Replace the entire file with this:

```python
"""
Django settings for fastship project.
"""
from datetime import timedelta
from pathlib import Path
from decouple import config

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = config(
    'SECRET_KEY', default='django-insecure--y#eifl6oznu@wjmj()s_v9(0@@@s)%znt1i()ht$%lva$+25%')

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = config('DEBUG', default=True, cast=bool)

ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='localhost,127.0.0.1',
                       cast=lambda v: [s.strip() for s in v.split(',')])

# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third-party apps
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'django_filters',
    # Local apps
    'accounts',
    'shipments',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # Must be first
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'fastship.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'fastship.wsgi.application'

# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# Static files (CSS, JavaScript, Images)
STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

MEDIA_URL = 'media/'
MEDIA_ROOT = BASE_DIR / 'media'

# REST Framework settings
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
}

# JWT settings
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'VERIFYING_KEY': None,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'AUTH_HEADER_NAME': 'HTTP_AUTHORIZATION',
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    'USER_AUTHENTICATION_RULE': 'rest_framework_simplejwt.authentication.default_user_authentication_rule',
    'AUTH_TOKEN_CLASSES': ('rest_framework_simplejwt.tokens.AccessToken',),
    'TOKEN_TYPE_CLAIM': 'token_type',
    'JTI_CLAIM': 'jti',
    'SLIDING_TOKEN_REFRESH_EXP_CLAIM': 'refresh_exp',
    'SLIDING_TOKEN_LIFETIME': timedelta(minutes=5),
    'SLIDING_TOKEN_REFRESH_LIFETIME': timedelta(days=1),
}

# CORS settings
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
]

CORS_ALLOW_CREDENTIALS = True

# Celery settings
CELERY_BROKER_URL = config('REDIS_URL', default='redis://localhost:6379/0')
CELERY_RESULT_BACKEND = config('REDIS_URL', default='redis://localhost:6379/0')
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_TIMEZONE = TIME_ZONE

# Email settings
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = config('EMAIL_HOST', default='smtp.gmail.com')
EMAIL_PORT = config('EMAIL_PORT', default=587, cast=int)
EMAIL_USE_TLS = config('EMAIL_USE_TLS', default=True, cast=bool)
EMAIL_HOST_USER = config('EMAIL_HOST_USER', default='')
EMAIL_HOST_PASSWORD = config('EMAIL_HOST_PASSWORD', default='')
DEFAULT_FROM_EMAIL = config(
    'DEFAULT_FROM_EMAIL', default='noreply@fastship.com')

# Twilio settings
TWILIO_ACCOUNT_SID = config('TWILIO_ACCOUNT_SID', default='')
TWILIO_AUTH_TOKEN = config('TWILIO_AUTH_TOKEN', default='')
TWILIO_PHONE_NUMBER = config('TWILIO_PHONE_NUMBER', default='')

FRONTEND_URL = config('FRONTEND_URL', default='http://localhost:3000')

# Custom User Model
AUTH_USER_MODEL = 'accounts.User'
```

---

## Step 4: Accounts App - Models

### Step 4.1: Create accounts/models.py

**File:** `backend/accounts/models.py`

Replace the entire file with this:

```python
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom User model extending Django's AbstractUser"""
    
    USER_TYPE_CHOICES = [
        ('seller', 'Seller'),
        ('partner', 'Delivery Partner'),
    ]

    user_type = models.CharField(max_length=10, choices=USER_TYPE_CHOICES)
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    company_name = models.CharField(max_length=200, blank=True, null=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.username} ({self.get_user_type_display()})"


class SellerProfile(models.Model):
    """Extended profile for sellers"""
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name='seller_profile')
    business_license = models.CharField(max_length=100, blank=True, null=True)
    tax_id = models.CharField(max_length=50, blank=True, null=True)
    payment_method = models.CharField(max_length=50, default='bank_transfer')
    bank_account = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return f"Seller Profile: {self.user.username}"


class DeliveryPartnerProfile(models.Model):
    """Extended profile for delivery partners"""
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name='partner_profile')
    vehicle_type = models.CharField(
        max_length=50,
        choices=[
            ('bike', 'Motorcycle'),
            ('car', 'Car'),
            ('van', 'Van'),
            ('truck', 'Truck'),
        ],
        default='bike',
    )
    vehicle_number = models.CharField(max_length=20, blank=True, null=True)
    license_number = models.CharField(max_length=50, blank=True, null=True)
    is_available = models.BooleanField(default=True)
    current_location_lat = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True)
    current_location_lng = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=5.00)
    total_deliveries = models.IntegerField(default=0)

    def __str__(self):
        return f"Partner Profile: {self.user.username}"
```

**💡 Explanation:**
- `AbstractUser` gives us username, email, password fields
- `OneToOneField` creates 1-to-1 relationship (one user = one profile)
- `related_name` allows reverse lookup: `user.seller_profile`
- `choices` limits field values to specific options

---

## Step 5: Accounts App - Token Utilities

### Step 5.1: Create accounts/tokens.py

**File:** `backend/accounts/tokens.py` (create new file)

```python
from django.core import signing


def make_email_verification_token(user_id: int) -> str:
    """Create a signed token for email verification"""
    signer = signing.TimestampSigner(salt='email-verify')
    return signer.sign(str(user_id))


def read_email_verification_token(token: str, max_age_seconds: int = 60 * 60 * 24) -> int:
    """Verify and extract user_id from token (24 hour expiry)"""
    signer = signing.TimestampSigner(salt='email-verify')
    user_id = signer.unsign(token, max_age=max_age_seconds)
    return int(user_id)


def make_password_reset_token(user_id: int) -> str:
    """Create a signed token for password reset"""
    signer = signing.TimestampSigner(salt='password-reset')
    return signer.sign(str(user_id))


def read_password_reset_token(token: str, max_age_seconds: int = 60 * 60 * 24) -> int:
    """Verify and extract user_id from token (24 hour expiry)"""
    signer = signing.TimestampSigner(salt='password-reset')
    user_id = signer.unsign(token, max_age=max_age_seconds)
    return int(user_id)
```

**💡 Explanation:**
- Django's `signing` module creates tamper-proof tokens
- `salt` prevents token reuse across different purposes
- `max_age` enforces expiration (24 hours = 86400 seconds)
- Returns user_id if valid, raises exception if invalid/expired

---

## Step 6: Accounts App - Email Functions

### Step 6.1: Create accounts/emails.py

**File:** `backend/accounts/emails.py` (create new file)

```python
from django.conf import settings
from django.core.mail import send_mail
from .tokens import make_email_verification_token, make_password_reset_token


def _frontend_url(path: str) -> str:
    """Build frontend URL"""
    base = getattr(settings, 'FRONTEND_URL', 'http://localhost:3000')
    return f"{base.rstrip('/')}/{path.lstrip('/')}"


def send_verification_email(user) -> None:
    """Send email verification link"""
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
    """Send password reset link"""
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
```

**💡 Explanation:**
- Generates tokens using our token functions
- Builds URLs pointing to frontend
- Sends emails using Django's `send_mail`
- `fail_silently=True` prevents errors from breaking app

---

Continue to next file...
