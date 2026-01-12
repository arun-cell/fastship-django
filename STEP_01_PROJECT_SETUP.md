# Step 1: Project Setup

## Commands to Run:

```bash
# 1. Create virtual environment
python -m venv venv

# 2. Activate it (Windows)
.\venv\Scripts\activate

# 3. Install Django and DRF
pip install django==6.0.1 djangorestframework==3.15.2

# 4. Create project (if starting fresh)
django-admin startproject fastship .

# 5. Create apps
python manage.py startapp accounts
python manage.py startapp shipments

# 6. Install all dependencies
pip install -r requirements.txt
```

## Project Structure Created:
```
backend/
├── accounts/
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── views.py
│   └── ...
├── shipments/
│   ├── __init__.py
│   ├── admin.py
│   ├── models.py
│   └── ...
├── fastship/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   └── ...
└── manage.py
```
