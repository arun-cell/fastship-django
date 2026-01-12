# Complete Step-by-Step Tutorial: Building FastShip Django Backend

## 🎯 Learning Objectives
By the end of this tutorial, you'll understand:
- Django REST Framework API development
- JWT authentication
- Custom user models
- Celery async tasks
- Email/SMS notifications
- Complex model relationships

---

## 📋 Prerequisites
- Python 3.8+
- Basic Django knowledge
- Understanding of REST APIs
- Virtual environment knowledge

---

## 🚀 Step 1: Project Setup

### 1.1 Create Project Structure
```bash
# Create and activate virtual environment
python -m venv venv
# Windows
.\venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

# Install Django
pip install django==6.0.1 djangorestframework==3.15.2

# Create project (run from parent directory)
mkdir fastship-backend
cd fastship-backend
django-admin startproject fastship .

# Create apps
python manage.py startapp accounts
python manage.py startapp shipments
```

### 1.2 Install All Dependencies
```bash
pip install -r requirements.txt
```

The requirements.txt should contain:
```
Django==6.0.1
djangorestframework==3.15.2
djangorestframework-simplejwt==5.3.1
django-cors-headers==4.4.0
django-filter==24.3
psycopg2-binary==2.9.9
python-decouple==3.8
celery==5.3.4
redis==5.0.1
twilio==8.10.0
Pillow==10.4.0
```

---

## 🔧 Step 2: Configure Settings

### 2.1 Update `fastship/settings.py`

**Add to INSTALLED_APPS:**
```python
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third-party
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'django_filters',
    # Local apps
    'accounts',
    'shipments',
]
```

**Add CORS Middleware (FIRST in list):**
```python
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # Must be first
    'django.middleware.security.SecurityMiddleware',
    # ... rest of middleware
]
```

**Add REST Framework Configuration:**
```python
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
```

**Add JWT Configuration:**
```python
from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
}
```

**Add CORS Settings:**
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
]
CORS_ALLOW_CREDENTIALS = True
```

**Set Custom User Model:**
```python
AUTH_USER_MODEL = 'accounts.User'
```

**Add Environment Variables (use python-decouple):**
```python
from decouple import config

SECRET_KEY = config('SECRET_KEY', default='django-insecure-key')
DEBUG = config('DEBUG', default=True, cast=bool)
EMAIL_HOST = config('EMAIL_HOST', default='smtp.gmail.com')
# ... etc
```

---

## 👤 Step 3: Create Custom User Model

### 3.1 Create `accounts/models.py`

**Why Custom User Model?**
- We need user types (seller/partner)
- Need email verification
- Must be created BEFORE first migration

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

**Key Points:**
- `AbstractUser` gives us username, email, password, etc.
- `OneToOneField` for profiles (one user = one profile)
- `related_name` allows reverse lookup (user.seller_profile)
- `choices` limits field values
- `auto_now_add` sets on creation, `auto_now` updates on save

---

## 🔐 Step 4: Create Authentication System

### 4.1 Create Token Utilities (`accounts/tokens.py`)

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

**How it works:**
- Django's `signing` module creates tamper-proof tokens
- `salt` prevents token reuse across different purposes
- `max_age` enforces expiration
- Returns user_id if valid, raises exception if invalid/expired

---

## 📧 Step 5: Email Functions (`accounts/emails.py`)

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

---

## 📝 Step 6: Create Serializers (`accounts/serializers.py`)

```python
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User, SellerProfile, DeliveryPartnerProfile


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Handle user registration"""
    password = serializers.CharField(
        write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password_confirm', 
                  'first_name', 'last_name', 'user_type', 'phone', 
                  'address', 'company_name')

    def validate(self, attrs):
        """Custom validation"""
        email = attrs.get('email')
        if email and User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                {'email': 'A user with this email already exists.'})
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match.")
        return attrs

    def create(self, validated_data):
        """Create user with hashed password"""
        validated_data.pop('password_confirm')
        user = User.objects.create_user(**validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    """Handle user login"""
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            candidate = User.objects.filter(email__iexact=email).first()
            if not candidate:
                raise serializers.ValidationError('Invalid credentials.')

            user = authenticate(
                request=self.context.get('request'),
                username=candidate.username,
                password=password,
            )
            if not user:
                raise serializers.ValidationError('Invalid credentials.')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled.')
            if not user.is_verified:
                raise serializers.ValidationError(
                    'Please verify your email before logging in.')
            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError(
                'Must include email and password.')


class UserProfileSerializer(serializers.ModelSerializer):
    """Serialize user data (no password)"""
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 
                  'user_type', 'phone', 'address', 'company_name', 
                  'is_verified', 'created_at')
        read_only_fields = ('id', 'created_at')


class SellerProfileSerializer(serializers.ModelSerializer):
    """Serialize seller profile with nested user data"""
    user = UserProfileSerializer(read_only=True)

    class Meta:
        model = SellerProfile
        fields = '__all__'


class DeliveryPartnerProfileSerializer(serializers.ModelSerializer):
    """Serialize partner profile with nested user data"""
    user = UserProfileSerializer(read_only=True)

    class Meta:
        model = DeliveryPartnerProfile
        fields = '__all__'


class DeliveryPartnerUpdateSerializer(serializers.ModelSerializer):
    """Update partner location and availability"""
    class Meta:
        model = DeliveryPartnerProfile
        fields = ('current_location_lat', 'current_location_lng', 'is_available')
```

**Key Points:**
- `write_only=True` means password never returned in API response
- `validate()` runs before `create()`
- `create_user()` hashes password automatically
- Nested serializers for related objects

---

## 🎯 Step 7: Create Views (`accounts/views.py`)

See the existing code - it's comprehensive! Key concepts:

1. **Class-based views** (RegisterView) vs **function-based** (login_view)
2. **Permission classes** control access
3. **JWT tokens** generated with RefreshToken
4. **Profile creation** happens during registration
5. **Email verification** is required before login

---

## 📦 Step 8: Create Shipment Models

See `shipments/models.py` - key concepts:

1. **ForeignKey** - Many shipments belong to one user
2. **ManyToManyField** - Shipments can have multiple tags
3. **Auto-generated fields** - tracking_number in `save()` method
4. **UUID fields** - review_token for anonymous reviews
5. **Status workflow** - Using choices for state management

---

## 🔄 Step 9: Migrations

```bash
# After creating models
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser
```

**Important:** 
- Delete migrations folder if you need to change User model
- Custom User model must be created before first migration

---

## 🧪 Step 10: Test Your API

```bash
# Start server
python manage.py runserver

# Test endpoints (use Postman or curl)
# Register
POST http://localhost:8000/api/accounts/register/
{
  "username": "seller1",
  "email": "seller@test.com",
  "password": "testpass123",
  "password_confirm": "testpass123",
  "user_type": "seller",
  "first_name": "John",
  "last_name": "Doe"
}

# Login
POST http://localhost:8000/api/accounts/login/
{
  "email": "seller@test.com",
  "password": "testpass123"
}

# Create Shipment (with Authorization header)
POST http://localhost:8000/api/shipments/
Authorization: Bearer <access_token>
```

---

## 📚 Key Learning Points

### 1. **Models**
- `AbstractUser` for custom user models
- `OneToOneField` for 1-to-1 relationships
- `ForeignKey` for many-to-one
- `ManyToManyField` for many-to-many

### 2. **Serializers**
- Convert models ↔ JSON
- Validate input data
- Control what fields are returned
- Nested serializers for related objects

### 3. **Views**
- Class-based views for CRUD operations
- Function-based views for custom logic
- Permission classes control access
- JWT for stateless authentication

### 4. **Authentication Flow**
1. User registers → profile created → verification email sent
2. User clicks link → email verified → can login
3. User logs in → receives JWT tokens
4. User includes token in requests → authenticated

### 5. **Best Practices**
- Use environment variables for secrets
- Hash passwords (Django does this automatically)
- Validate input data
- Handle errors gracefully
- Use async tasks for time-consuming operations

---

## 🎓 Next Steps

1. Write tests for your views and models
2. Add API documentation with drf-spectacular
3. Set up Docker for containerization
4. Configure CI/CD with GitHub Actions
5. Add logging and monitoring

---

## 🐛 Common Issues

1. **"AUTH_USER_MODEL must not be changed after first migration"**
   - Delete migrations and database, create again

2. **CORS errors**
   - Check CORS_ALLOWED_ORIGINS matches frontend URL

3. **Token expired**
   - Use refresh token to get new access token

4. **Email not sending**
   - Check EMAIL settings in settings.py
   - Use console backend for testing: `EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'`

---

Good luck building! 🚀
