# Build Checklist - Track Your Progress

Use this checklist as you build the project step by step.

## ✅ Project Setup
- [ ] Create virtual environment
- [ ] Activate virtual environment
- [ ] Install Django and dependencies
- [ ] Create Django project: `django-admin startproject fastship .`
- [ ] Create apps: `accounts` and `shipments`
- [ ] Install all packages from requirements.txt

## ✅ Configuration
- [ ] Update `settings.py` INSTALLED_APPS
- [ ] Add CORS middleware (first in list)
- [ ] Configure REST_FRAMEWORK settings
- [ ] Configure SIMPLE_JWT settings
- [ ] Add CORS_ALLOWED_ORIGINS
- [ ] Set AUTH_USER_MODEL = 'accounts.User'
- [ ] Add email configuration
- [ ] Add Celery configuration

## ✅ Models
- [ ] Create `accounts/models.py` - User model
- [ ] Create `accounts/models.py` - SellerProfile
- [ ] Create `accounts/models.py` - DeliveryPartnerProfile
- [ ] Create `shipments/models.py` - Tag model
- [ ] Create `shipments/models.py` - Shipment model
- [ ] Create `shipments/models.py` - ShipmentTracking
- [ ] Create `shipments/models.py` - ShipmentDocument
- [ ] Create `shipments/models.py` - DeliveryReview

## ✅ Migrations
- [ ] Run `python manage.py makemigrations`
- [ ] Run `python manage.py migrate`
- [ ] Verify migrations created successfully
- [ ] Create superuser: `python manage.py createsuperuser`

## ✅ Utilities
- [ ] Create `accounts/tokens.py` - token functions
- [ ] Create `accounts/emails.py` - email functions

## ✅ Serializers
- [ ] Create `accounts/serializers.py` - UserRegistrationSerializer
- [ ] Create `accounts/serializers.py` - UserLoginSerializer
- [ ] Create `accounts/serializers.py` - UserProfileSerializer
- [ ] Create `accounts/serializers.py` - SellerProfileSerializer
- [ ] Create `accounts/serializers.py` - DeliveryPartnerProfileSerializer
- [ ] Create `shipments/serializers.py` - ShipmentSerializer
- [ ] Create `shipments/serializers.py` - ShipmentCreateSerializer
- [ ] Create `shipments/serializers.py` - ShipmentTrackingSerializer

## ✅ Views
- [ ] Create `accounts/views.py` - RegisterView
- [ ] Create `accounts/views.py` - login_view
- [ ] Create `accounts/views.py` - logout_view
- [ ] Create `accounts/views.py` - verify_email
- [ ] Create `accounts/views.py` - forgot_password
- [ ] Create `accounts/views.py` - reset_password
- [ ] Create `accounts/views.py` - ProfileView
- [ ] Create `shipments/views.py` - ShipmentListCreateView
- [ ] Create `shipments/views.py` - ShipmentDetailView
- [ ] Create `shipments/views.py` - add_tracking_update
- [ ] Create `shipments/views.py` - track_shipment

## ✅ URLs
- [ ] Update `fastship/urls.py` - include account URLs
- [ ] Update `fastship/urls.py` - include shipment URLs
- [ ] Create `accounts/urls.py` - all endpoints
- [ ] Create `shipments/urls.py` - all endpoints

## ✅ Async Tasks
- [ ] Create `shipments/tasks.py` - Celery tasks
- [ ] Configure Celery in `fastship/__init__.py`
- [ ] Test async task execution

## ✅ Testing
- [ ] Test user registration
- [ ] Test email verification
- [ ] Test login/logout
- [ ] Test password reset
- [ ] Test shipment creation
- [ ] Test shipment tracking
- [ ] Test partner assignment

## ✅ Documentation
- [ ] Update README.md
- [ ] Document API endpoints
- [ ] Add environment variable examples
- [ ] Add deployment instructions

---

## 🎯 Quick Test Commands

```bash
# Run migrations
python manage.py makemigrations
python manage.py migrate

# Start server
python manage.py runserver

# Start Celery worker (in separate terminal)
celery -A fastship worker -l info

# Create superuser
python manage.py createsuperuser

# Run tests (when you write them)
python manage.py test
```

---

## 📝 Notes

Write your notes here as you learn:



