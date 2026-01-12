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
    serializer = UserLoginSerializer(
        data=request.data, context={'request': request})
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data['user']

    refresh = RefreshToken.for_user(user)
    return Response({
        'user': UserProfileSerializer(user).data,
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    try:
        refresh_token = request.data["refresh"]
        token = RefreshToken(refresh_token)
        token.blacklist()
        return Response({"message": "Successfully logged out."}, status=status.HTTP_200_OK)
    except Exception:
        return Response({"error": "Invalid token."}, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class SellerProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = SellerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return SellerProfile.objects.get(user=self.request.user)


class DeliveryPartnerProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = DeliveryPartnerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return DeliveryPartnerProfile.objects.get(user=self.request.user)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_partner_location(request):
    try:
        profile = DeliveryPartnerProfile.objects.get(user=request.user)
        serializer = DeliveryPartnerUpdateSerializer(
            profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
    except DeliveryPartnerProfile.DoesNotExist:
        return Response({"error": "Profile not found."}, status=status.HTTP_404_NOT_FOUND)
