# Quick Start Guide - FastShip Backend

## 🚀 Get Started in 5 Minutes

### Step 1: Setup Environment
```bash
# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 2: Configure Database
```bash
# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser
```

### Step 3: Start Server
```bash
# Development server
python manage.py runserver

# Server runs on http://localhost:8000
```

### Step 4: Start Celery (Optional, for async tasks)
```bash
# In a separate terminal
celery -A fastship worker -l info
```

---

## 📋 Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Security
SECRET_KEY=your-secret-key-here
DEBUG=True

# Email (for development, use console backend)
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password

# Twilio (optional)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# Redis (for Celery)
REDIS_URL=redis://localhost:6379/0

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

**Quick Setup:**
```python
# For testing without email setup, add to settings.py:
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'
```

---

## 🧪 Test Your Setup

### 1. Register a User
```bash
curl -X POST http://localhost:8000/api/accounts/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "testpass123",
    "password_confirm": "testpass123",
    "user_type": "seller",
    "first_name": "Test",
    "last_name": "User"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:8000/api/accounts/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpass123"
  }'
```

### 3. Access Protected Endpoint
```bash
# Use the access token from login response
curl http://localhost:8000/api/accounts/profile/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 📚 Learning Path

Follow these files in order:

1. **STEP_01_PROJECT_SETUP.md** - Initial setup
2. **COMPLETE_BUILD_TUTORIAL.md** - Full walkthrough
3. **BUILD_CHECKLIST.md** - Track your progress
4. Reference existing code in `backend/` for examples

---

## 🐛 Troubleshooting

### Issue: "No module named 'decouple'"
**Solution:** `pip install python-decouple`

### Issue: "AUTH_USER_MODEL must not be changed"
**Solution:** Delete `db.sqlite3` and `migrations/` folders, run migrations again

### Issue: CORS errors
**Solution:** Check `CORS_ALLOWED_ORIGINS` in settings.py matches your frontend URL

### Issue: Email not sending
**Solution:** For development, use console backend:
```python
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'
```

### Issue: Celery tasks not running
**Solution:** Make sure Redis is running and Celery worker is started

---

## 📖 Key Concepts

1. **Models** - Database tables (User, Shipment, etc.)
2. **Serializers** - Convert models to/from JSON
3. **Views** - Handle HTTP requests
4. **URLs** - Route requests to views
5. **JWT** - Token-based authentication
6. **Celery** - Background tasks (emails, SMS)

---

## 🎯 Next Steps

- [ ] Complete the tutorial
- [ ] Test all endpoints
- [ ] Write unit tests
- [ ] Set up Docker
- [ ] Deploy to production

---

Happy coding! 🚀
