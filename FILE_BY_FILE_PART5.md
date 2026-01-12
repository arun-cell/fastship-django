# File-by-File Build Guide - Part 5 (URLs & Final Setup)

## Step 14: Shipments App - URLs

### Step 14.1: Create shipments/urls.py

**File:** `backend/shipments/urls.py` (create new file)

```python
from django.urls import path
from . import views

urlpatterns = [
    # Shipment CRUD
    path('', views.ShipmentListCreateView.as_view(), name='shipment-list'),
    path('<int:pk>/', views.ShipmentDetailView.as_view(), name='shipment-detail'),
    
    # Tracking
    path('<int:shipment_id>/tracking/', views.add_tracking_update, name='add-tracking'),
    path('track/<str:tracking_number>/', views.track_shipment, name='track-shipment'),
    path('public-track/<str:tracking_number>/', views.public_track_shipment, 
         name='public-track-shipment'),
    
    # Documents & Reviews
    path('<int:shipment_id>/documents/', views.ShipmentDocumentListCreateView.as_view(), 
         name='shipment-documents'),
    path('<int:shipment_id>/reviews/', views.DeliveryReviewListCreateView.as_view(), 
         name='shipment-reviews'),
    
    # Partner Operations
    path('available/', views.available_shipments, name='available-shipments'),
    path('<int:shipment_id>/accept/', views.accept_shipment, name='accept-shipment'),
    
    # Tags
    path('tags/', views.list_tags, name='tags-list'),
    path('<int:shipment_id>/tags/add/', views.add_tag, name='shipment-add-tag'),
    path('<int:shipment_id>/tags/remove/', views.remove_tag, name='shipment-remove-tag'),
    
    # Shipment Actions
    path('<int:shipment_id>/cancel/', views.cancel_shipment, name='cancel_shipment'),
    
    # Review by Token (Anonymous)
    path('review/<uuid:token>/', views.review_by_token_page, name='review_by_token_page'),
    path('review/<uuid:token>/submit/', views.submit_review_by_token, 
         name='submit_review_by_token'),
]
```

---

## Step 15: Main URL Configuration

### Step 15.1: Update fastship/urls.py

**File:** `backend/fastship/urls.py`

Replace the entire file with this:

```python
"""
URL configuration for fastship project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls')),
    path('api/shipments/', include('shipments.urls')),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
```

---

## Step 16: Celery Configuration

### Step 16.1: Update fastship/__init__.py

**File:** `backend/fastship/__init__.py`

Replace the entire file with this:

```python
# Celery configuration
from celery import Celery
import os

# Set default Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'fastship.settings')

app = Celery('fastship')

# Load task modules from all registered Django apps
app.config_from_object('django.conf:settings', namespace='CELERY')

# Auto-discover tasks from all installed apps
app.autodiscover_tasks()

@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')
```

---

## Step 17: Run Migrations

Now that all models are created, run migrations:

```bash
# From backend/ directory
python manage.py makemigrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser
```

**Expected output:**
- Migrations created for `accounts` app
- Migrations created for `shipments` app
- Database tables created

---

## Step 18: Test Your Setup

### Step 18.1: Start the Server

```bash
python manage.py runserver
```

Server should start on `http://localhost:8000`

### Step 18.2: Test Endpoints (using curl or Postman)

**1. Register a User:**
```bash
POST http://localhost:8000/api/accounts/register/
Content-Type: application/json

{
  "username": "seller1",
  "email": "seller@test.com",
  "password": "testpass123",
  "password_confirm": "testpass123",
  "user_type": "seller",
  "first_name": "John",
  "last_name": "Doe"
}
```

**2. Login:**
```bash
POST http://localhost:8000/api/accounts/login/
Content-Type: application/json

{
  "email": "seller@test.com",
  "password": "testpass123"
}
```

**3. Get Profile (with token):**
```bash
GET http://localhost:8000/api/accounts/profile/
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### Step 18.3: Start Celery Worker (Optional)

In a separate terminal:

```bash
# From backend/ directory
celery -A fastship worker -l info
```

This enables async task processing for notifications.

---

## Step 19: Admin Configuration (Optional)

### Step 19.1: Register Models in Admin

**File:** `backend/accounts/admin.py`

```python
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, SellerProfile, DeliveryPartnerProfile


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'user_type', 'is_verified', 'created_at')
    list_filter = ('user_type', 'is_verified', 'is_staff', 'is_superuser')
    fieldsets = UserAdmin.fieldsets + (
        ('Custom Fields', {'fields': ('user_type', 'phone', 'address', 
                                     'company_name', 'is_verified')}),
    )


@admin.register(SellerProfile)
class SellerProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'business_license', 'tax_id', 'payment_method')


@admin.register(DeliveryPartnerProfile)
class DeliveryPartnerProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'vehicle_type', 'is_available', 'rating', 'total_deliveries')
    list_filter = ('vehicle_type', 'is_available')
```

**File:** `backend/shipments/admin.py`

```python
from django.contrib import admin
from .models import Shipment, ShipmentTracking, ShipmentDocument, DeliveryReview, Tag


@admin.register(Shipment)
class ShipmentAdmin(admin.ModelAdmin):
    list_display = ('tracking_number', 'seller', 'delivery_partner', 'status', 'created_at')
    list_filter = ('status', 'priority', 'created_at')
    search_fields = ('tracking_number', 'sender_name', 'recipient_name')
    readonly_fields = ('tracking_number', 'created_at', 'updated_at')


@admin.register(ShipmentTracking)
class ShipmentTrackingAdmin(admin.ModelAdmin):
    list_display = ('shipment', 'status', 'location', 'timestamp')
    list_filter = ('status', 'timestamp')
    readonly_fields = ('timestamp',)


@admin.register(ShipmentDocument)
class ShipmentDocumentAdmin(admin.ModelAdmin):
    list_display = ('shipment', 'document_type', 'uploaded_at')
    list_filter = ('document_type', 'uploaded_at')


@admin.register(DeliveryReview)
class DeliveryReviewAdmin(admin.ModelAdmin):
    list_display = ('shipment', 'rating', 'reviewed_by', 'reviewed_at')
    list_filter = ('rating', 'reviewed_at')


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ('name', 'instruction')
```

---

## Step 20: Create .env File (Optional)

**File:** `backend/.env` (create new file)

```env
# Security
SECRET_KEY=your-secret-key-here-change-this
DEBUG=True

# Email (for development, use console backend)
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=noreply@fastship.com

# Twilio (optional)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# Redis (for Celery)
REDIS_URL=redis://localhost:6379/0

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

---

## ✅ Checklist - Verify Everything Works

- [ ] All models created and migrated
- [ ] Server starts without errors
- [ ] Can register a user
- [ ] Can login and get JWT token
- [ ] Can create a shipment
- [ ] Can track a shipment
- [ ] Celery worker starts (if using notifications)
- [ ] Admin panel accessible at `/admin/`

---

## 🎉 Congratulations!

You've built the complete FastShip Django backend! 

### What You've Created:

✅ **Authentication System**
- User registration with email verification
- JWT login/logout
- Password reset

✅ **User Management**
- Custom User model with roles
- Seller and Partner profiles

✅ **Shipment Management**
- Full CRUD operations
- Auto partner assignment
- Status tracking
- OTP verification

✅ **Additional Features**
- Tag system
- Document uploads
- Review system (authenticated & anonymous)
- Email/SMS notifications
- Celery async tasks

---

## 📚 Next Steps

1. **Write Tests** - Add test cases for your views and models
2. **Add Docker** - Containerize your application
3. **Set up CI/CD** - Automate testing and deployment
4. **Deploy** - Deploy to production (AWS, Heroku, etc.)

Happy coding! 🚀
