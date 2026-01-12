# File-by-File Build Guide - Part 2

## Step 7: Accounts App - Serializers

### Step 7.1: Create accounts/serializers.py

**File:** `backend/accounts/serializers.py`

Replace the entire file with this:

```python
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User, SellerProfile, DeliveryPartnerProfile


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Handle user registration with password confirmation"""
    password = serializers.CharField(
        write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password_confirm', 
                  'first_name', 'last_name', 'user_type', 'phone', 
                  'address', 'company_name')

    def validate(self, attrs):
        """Custom validation for registration"""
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
    """Handle user login with email and password"""
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            # Find user by email (case-insensitive)
            candidate = User.objects.filter(email__iexact=email).first()
            if not candidate:
                raise serializers.ValidationError('Invalid credentials.')

            # Authenticate using username (Django requirement)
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
    """Serialize user data (excludes password)"""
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

**💡 Explanation:**
- `write_only=True` means password never returned in API response
- `validate()` runs before `create()` to check data
- `create_user()` automatically hashes password
- Nested serializers show related objects (user in profile)

---

## Step 8: Accounts App - Views

### Step 8.1: Create accounts/views.py

**File:** `backend/accounts/views.py`

Replace the entire file with this:

```python
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model

from .emails import send_password_reset_email, send_verification_email
from .tokens import read_email_verification_token, read_password_reset_token
from .models import SellerProfile, DeliveryPartnerProfile
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer,
    UserProfileSerializer, SellerProfileSerializer,
    DeliveryPartnerProfileSerializer, DeliveryPartnerUpdateSerializer
)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """User registration endpoint"""
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Create profile based on user type
        if user.user_type == 'seller':
            SellerProfile.objects.create(user=user)
        elif user.user_type == 'partner':
            DeliveryPartnerProfile.objects.create(user=user)

        # Send verification email (login is gated by is_verified)
        send_verification_email(user)

        return Response(
            {
                'message': 'Registration successful. Please verify your email before logging in.',
                'user': UserProfileSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


@api_view(['GET'])
@permission_classes([AllowAny])
def verify_email(request):
    """Verify user email via token"""
    token = request.query_params.get('token')
    if not token:
        return Response({'error': 'Token is required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user_id = read_email_verification_token(token)
        user = User.objects.get(id=user_id)
        user.is_verified = True
        user.save(update_fields=['is_verified'])
        return Response({'message': 'Account verified successfully.'})
    except Exception:
        return Response({'error': 'Invalid or expired token.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password(request):
    """Request password reset email"""
    email = request.data.get('email')
    if not email:
        return Response({'error': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(email__iexact=email).first()
    # Always return success to avoid user enumeration
    if user:
        send_password_reset_email(user)
    return Response({'message': 'If your email exists, a reset link was sent.'})


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):
    """Reset password using token"""
    token = request.data.get('token')
    password = request.data.get('password')
    if not token or not password:
        return Response({'error': 'Token and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user_id = read_password_reset_token(token)
        user = User.objects.get(id=user_id)
        user.set_password(password)
        user.save(update_fields=['password'])
        return Response({'message': 'Password reset successful.'})
    except Exception:
        return Response({'error': 'Invalid or expired token.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """User login endpoint - returns JWT tokens"""
    serializer = UserLoginSerializer(
        data=request.data, context={'request': request})
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data['user']

    # Generate JWT tokens
    refresh = RefreshToken.for_user(user)
    return Response({
        'user': UserProfileSerializer(user).data,
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """Logout endpoint - blacklists refresh token"""
    try:
        refresh_token = request.data["refresh"]
        token = RefreshToken(refresh_token)
        token.blacklist()
        return Response({"message": "Successfully logged out."}, status=status.HTTP_200_OK)
    except Exception:
        return Response({"error": "Invalid token."}, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(generics.RetrieveUpdateAPIView):
    """Get and update current user profile"""
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class SellerProfileView(generics.RetrieveUpdateAPIView):
    """Get and update seller profile"""
    serializer_class = SellerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return SellerProfile.objects.get(user=self.request.user)


class DeliveryPartnerProfileView(generics.RetrieveUpdateAPIView):
    """Get and update delivery partner profile"""
    serializer_class = DeliveryPartnerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return DeliveryPartnerProfile.objects.get(user=self.request.user)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_partner_location(request):
    """Update delivery partner location and availability"""
    try:
        profile = DeliveryPartnerProfile.objects.get(user=request.user)
        serializer = DeliveryPartnerUpdateSerializer(
            profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    except DeliveryPartnerProfile.DoesNotExist:
        return Response({"error": "Profile not found."}, status=status.HTTP_404_NOT_FOUND)
```

**💡 Explanation:**
- `@api_view` decorator for function-based views
- `@permission_classes` controls who can access
- `RefreshToken.for_user()` creates JWT tokens
- `token.blacklist()` invalidates refresh token on logout
- `generics.RetrieveUpdateAPIView` provides GET/PATCH automatically

---

## Step 9: Accounts App - URLs

### Step 9.1: Create accounts/urls.py

**File:** `backend/accounts/urls.py` (create new file)

```python
from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('verify-email/', views.verify_email, name='verify-email'),
    path('forgot-password/', views.forgot_password, name='forgot-password'),
    path('reset-password/', views.reset_password, name='reset-password'),
    
    # Profiles
    path('profile/', views.ProfileView.as_view(), name='profile'),
    path('seller/profile/', views.SellerProfileView.as_view(), name='seller-profile'),
    path('partner/profile/', views.DeliveryPartnerProfileView.as_view(),
         name='partner-profile'),
    path('partner/location/', views.update_partner_location,
         name='update-partner-location'),
]
```

---

Continue to Part 3 for Shipments app...
