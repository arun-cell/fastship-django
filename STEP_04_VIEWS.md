# Step 4: Create Views

## Step 4.1: Authentication Views (`accounts/views.py`)

Views handle HTTP requests and return responses.

Key Views:
1. **RegisterView** - User registration with profile creation
2. **login_view** - JWT token generation
3. **logout_view** - Token blacklisting
4. **verify_email** - Email verification endpoint
5. **forgot_password** - Password reset request
6. **reset_password** - Password reset with token
7. **ProfileView** - Get/Update user profile

Key Points:
- Use `@permission_classes([AllowAny])` for public endpoints
- Use `@permission_classes([IsAuthenticated])` for protected endpoints
- JWT tokens are generated using RefreshToken
