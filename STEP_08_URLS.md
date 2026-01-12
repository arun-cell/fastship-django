# Step 8: URL Configuration

## Step 8.1: Main URLs (`fastship/urls.py`)

Includes all app URLs and JWT refresh endpoint.

## Step 8.2: Account URLs (`accounts/urls.py`)

Authentication and profile endpoints:
- `/register/` - POST - User registration
- `/login/` - POST - User login
- `/logout/` - POST - User logout
- `/verify-email/` - GET - Email verification
- `/forgot-password/` - POST - Request password reset
- `/reset-password/` - POST - Reset password
- `/profile/` - GET/PATCH - User profile
- `/seller/profile/` - GET/PATCH - Seller profile
- `/partner/profile/` - GET/PATCH - Partner profile

## Step 8.3: Shipment URLs (`shipments/urls.py`)

Shipment management endpoints:
- `/` - GET/POST - List/Create shipments
- `/<id>/` - GET/PATCH/DELETE - Shipment details
- `/<id>/tracking/` - POST - Add tracking update
- `/track/<tracking_number>/` - GET - Track shipment
- `/available/` - GET - Available shipments
- `/<id>/accept/` - POST - Accept shipment
- `/<id>/cancel/` - GET - Cancel shipment
- `/review/<token>/` - GET/POST - Review by token
