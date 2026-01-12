# Step 2: Create Models

## Step 2.1: Custom User Model (`accounts/models.py`)

The User model extends Django's AbstractUser to add:
- User types (seller/partner)
- Email verification
- Profile-related fields

Key Points:
- We set `AUTH_USER_MODEL = 'accounts.User'` in settings
- Must be created BEFORE first migration
- Use AbstractUser to keep Django's built-in auth features
