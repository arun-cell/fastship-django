# Step 3: Create Serializers

## Step 3.1: Account Serializers (`accounts/serializers.py`)

Serializers convert Django models to JSON and validate input data.

Key Serializers:
1. **UserRegistrationSerializer** - Handles user signup
2. **UserLoginSerializer** - Validates login credentials
3. **UserProfileSerializer** - Returns user data
4. **SellerProfileSerializer** - Seller-specific profile
5. **DeliveryPartnerProfileSerializer** - Partner-specific profile

Key Points:
- Use `validate()` for custom validation
- Use `create()` for custom object creation
- `write_only=True` for password fields (never return passwords)
