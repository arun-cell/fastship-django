from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import APIException
from django.utils import timezone
from django.core.mail import send_mail
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter, SearchFilter
from accounts.models import DeliveryPartnerProfile
from django.conf import settings

from .models import DeliveryReview, Shipment, ShipmentDocument, ShipmentTracking, Tag
from .serializers import (
    ShipmentSerializer, ShipmentCreateSerializer,
    ShipmentUpdateSerializer, ShipmentTrackingSerializer,
    ShipmentDocumentSerializer, DeliveryReviewSerializer,
    TrackingSerializer, TagSerializer
)
from .tasks import notify_shipment_status


def _send_sms(to: str, body: str) -> None:
    if not to:
        return
    sid = getattr(settings, 'TWILIO_ACCOUNT_SID', '')
    token = getattr(settings, 'TWILIO_AUTH_TOKEN', '')
    number = getattr(settings, 'TWILIO_PHONE_NUMBER', '')
    if not sid or not token or not number:
        return
    try:
        from twilio.rest import Client
    except Exception:
        return
    try:
        Client(sid, token).messages.create(from_=number, to=to, body=body)
    except Exception:
        return


def _notify_recipient(shipment: Shipment, subject: str, body: str) -> None:
    if shipment.recipient_email:
        try:
            send_mail(
                subject=subject,
                message=body,
                from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', None),
                recipient_list=[shipment.recipient_email],
                fail_silently=True,
            )
        except Exception:
            pass
    if shipment.recipient_phone:
        _send_sms(shipment.recipient_phone, body)


def _generate_delivery_otp() -> str:
    import random

    return str(random.randint(100000, 999999))


class ShipmentListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'priority', 'sender_city', 'recipient_city']
    search_fields = ['tracking_number', 'sender_name', 'recipient_name']
    ordering_fields = ['created_at', 'estimated_delivery', 'shipping_cost']

    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'seller':
            return Shipment.objects.filter(seller=user)
        elif user.user_type == 'partner':
            return Shipment.objects.filter(delivery_partner=user)
        return Shipment.objects.none()

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ShipmentCreateSerializer
        return ShipmentSerializer

    def perform_create(self, serializer):
        # Auto-assign available delivery partner (FastShip parity)
        available_profiles = DeliveryPartnerProfile.objects.filter(
            is_available=True,
            user__user_type='partner',
        ).select_related('user')

        profile = available_profiles.order_by(
            'total_deliveries', '-rating').first()

        if not profile:
            raise APIException('No delivery partners are available.')

        shipment = serializer.save(
            delivery_partner=profile.user,
            status='confirmed',
        )

        ShipmentTracking.objects.create(
            shipment=shipment,
            status='confirmed',
            location='Assigned to delivery partner',
            remarks=f'Assigned to {profile.user.get_full_name()}',
        )

        notify_shipment_status.delay(shipment.id, 'confirmed')


class ShipmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'seller':
            return Shipment.objects.filter(seller=user)
        elif user.user_type == 'partner':
            return Shipment.objects.filter(delivery_partner=user)
        return Shipment.objects.none()

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return ShipmentUpdateSerializer
        return ShipmentSerializer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_tracking_update(request, shipment_id):
    try:
        shipment = Shipment.objects.get(id=shipment_id)

        # Check permissions
        if request.user.user_type == 'seller' and shipment.seller != request.user:
            return Response({"error": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
        if request.user.user_type == 'partner' and shipment.delivery_partner != request.user:
            return Response({"error": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

        otp = request.data.get('otp')
        next_status = request.data.get('status')

        if next_status == 'out_for_delivery':
            shipment.delivery_otp = _generate_delivery_otp()
            shipment.delivery_otp_created_at = timezone.now()
            notify_shipment_status.delay(shipment.id, 'out_for_delivery')

        if next_status == 'delivered':
            if not shipment.delivery_otp or not otp or str(otp) != str(shipment.delivery_otp):
                return Response(
                    {'error': 'Invalid delivery OTP.'},
                    status=status.HTTP_403_FORBIDDEN,
                )
            shipment.delivered_at = timezone.now()
            shipment.actual_delivery = shipment.delivered_at
            notify_shipment_status.delay(shipment.id, 'delivered')

        data = request.data.copy()
        # Not a model field; used only for delivered verification.
        data.pop('otp', None)

        serializer = ShipmentTrackingSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save(shipment=shipment)

        # Update shipment status
        shipment.status = serializer.validated_data['status']
        shipment.save()

        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except Shipment.DoesNotExist:
        return Response({"error": "Shipment not found."}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_track_shipment(request, tracking_number):
    try:
        shipment = Shipment.objects.get(tracking_number=tracking_number)
        tracking_updates = shipment.tracking_updates.all()
        return Response(
            {
                'shipment': ShipmentSerializer(shipment).data,
                'tracking': TrackingSerializer(tracking_updates, many=True).data,
            }
        )
    except Shipment.DoesNotExist:
        return Response({'error': 'Shipment not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([AllowAny])
def list_tags(request):
    tags = Tag.objects.all().order_by('name')
    return Response(TagSerializer(tags, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_tag(request, shipment_id):
    name = request.data.get('name')
    if not name:
        return Response({'error': 'Tag name is required.'}, status=status.HTTP_400_BAD_REQUEST)

    allowed = {k for k, _ in Tag.TAG_CHOICES}
    if name not in allowed:
        return Response({'error': 'Invalid tag name.'}, status=status.HTTP_400_BAD_REQUEST)

    shipment = Shipment.objects.get(id=shipment_id)
    if request.user.user_type == 'seller' and shipment.seller != request.user:
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
    if request.user.user_type == 'partner' and shipment.delivery_partner != request.user:
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

    tag, _ = Tag.objects.get_or_create(name=name)
    shipment.tags.add(tag)
    return Response(ShipmentSerializer(shipment).data)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_tag(request, shipment_id):
    name = request.data.get('name')
    if not name:
        return Response({'error': 'Tag name is required.'}, status=status.HTTP_400_BAD_REQUEST)

    allowed = {k for k, _ in Tag.TAG_CHOICES}
    if name not in allowed:
        return Response({'error': 'Invalid tag name.'}, status=status.HTTP_400_BAD_REQUEST)

    shipment = Shipment.objects.get(id=shipment_id)
    if request.user.user_type == 'seller' and shipment.seller != request.user:
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
    if request.user.user_type == 'partner' and shipment.delivery_partner != request.user:
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

    try:
        tag = Tag.objects.get(name=name)
    except Tag.DoesNotExist:
        return Response({'error': 'Tag not found.'}, status=status.HTTP_404_NOT_FOUND)

    shipment.tags.remove(tag)
    return Response(ShipmentSerializer(shipment).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def track_shipment(request, tracking_number):
    try:
        shipment = Shipment.objects.get(tracking_number=tracking_number)

        # Check permissions
        if request.user.user_type == 'seller' and shipment.seller != request.user:
            return Response({"error": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
        if request.user.user_type == 'partner' and shipment.delivery_partner != request.user:
            return Response({"error": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

        tracking_updates = shipment.tracking_updates.all()
        serializer = TrackingSerializer(tracking_updates, many=True)
        return Response(serializer.data)
    except Shipment.DoesNotExist:
        return Response({"error": "Shipment not found."}, status=status.HTTP_404_NOT_FOUND)


class ShipmentDocumentListCreateView(generics.ListCreateAPIView):
    serializer_class = ShipmentDocumentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        shipment_id = self.kwargs['shipment_id']
        return ShipmentDocument.objects.filter(shipment_id=shipment_id)

    def perform_create(self, serializer):
        shipment_id = self.kwargs['shipment_id']
        serializer.save(shipment_id=shipment_id)


class DeliveryReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = DeliveryReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        shipment_id = self.kwargs['shipment_id']
        return DeliveryReview.objects.filter(shipment_id=shipment_id)

    def perform_create(self, serializer):
        shipment_id = self.kwargs['shipment_id']
        serializer.save(shipment_id=shipment_id, reviewed_by=self.request.user)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def available_shipments(request):
    """Get available shipments for delivery partners"""
    if request.user.user_type != 'partner':
        return Response({"error": "Only delivery partners can view available shipments."}, status=status.HTTP_403_FORBIDDEN)

    shipments = Shipment.objects.filter(
        status='pending', delivery_partner__isnull=True)
    serializer = ShipmentSerializer(shipments, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def cancel_shipment(request, shipment_id):
    """Cancel a shipment if allowed (only before picked_up/in_transit)."""
    try:
        shipment = Shipment.objects.get(id=shipment_id)

        # Permission check
        if request.user.user_type == 'seller' and shipment.seller != request.user:
            return Response({"error": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
        if request.user.user_type == 'partner' and shipment.delivery_partner != request.user:
            return Response({"error": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

        # Strict status transition: can only cancel if not picked_up or in_transit
        if shipment.status in ['picked_up', 'in_transit', 'out_for_delivery', 'delivered']:
            return Response(
                {"error": f"Cannot cancel shipment in '{shipment.status}' status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create a tracking event for cancellation
        ShipmentTracking.objects.create(
            shipment=shipment,
            status='cancelled',
            location='System',
            remarks='Shipment cancelled by user.'
        )

        shipment.status = 'cancelled'
        shipment.save()

        notify_shipment_status.delay(shipment.id, 'cancelled')

        return Response({'message': 'Shipment cancelled successfully.'})
    except Shipment.DoesNotExist:
        return Response({"error": "Shipment not found."}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([AllowAny])
def review_by_token_page(request, token):
    """
    Render a simple HTML page for review submission by token.
    For API parity, return JSON with shipment details.
    """
    try:
        shipment = Shipment.objects.get(review_token=token)
        if shipment.review_submitted_at:
            return Response(
                {'error': 'Review already submitted.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return Response({
            'shipment': ShipmentSerializer(shipment).data,
            'message': 'Submit your review for this shipment.'
        })
    except Shipment.DoesNotExist:
        return Response(
            {'error': 'Invalid review token.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def submit_review_by_token(request, token):
    """
    Submit an anonymous review using a review token.
    """
    try:
        shipment = Shipment.objects.get(review_token=token)
        if shipment.review_submitted_at:
            return Response(
                {'error': 'Review already submitted.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        rating = request.data.get('rating')
        comment = request.data.get('comment', '')
        if not rating or not (1 <= int(rating) <= 5):
            return Response(
                {'error': 'Rating must be between 1 and 5.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        # Create DeliveryReview (anonymous; no user)
        DeliveryReview.objects.create(
            shipment=shipment,
            rating=int(rating),
            comment=comment,
            reviewed_by=None,  # Anonymous; set to nullable if needed
        )
        shipment.review_submitted_at = timezone.now()
        shipment.save()
        return Response({'message': 'Review submitted successfully.'})
    except Shipment.DoesNotExist:
        return Response(
            {'error': 'Invalid review token.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def accept_shipment(request, shipment_id):
    """Accept a shipment for delivery"""
    if request.user.user_type != 'partner':
        return Response({"error": "Only delivery partners can accept shipments."}, status=status.HTTP_403_FORBIDDEN)

    try:
        shipment = Shipment.objects.get(
            id=shipment_id, status='pending', delivery_partner__isnull=True)
        shipment.delivery_partner = request.user
        shipment.status = 'confirmed'
        shipment.save()

        # Add tracking update
        ShipmentTracking.objects.create(
            shipment=shipment,
            status='confirmed',
            location='Accepted by delivery partner',
            remarks=f'Shipment accepted by {request.user.get_full_name()}'
        )

        serializer = ShipmentSerializer(shipment)
        return Response(serializer.data)
    except Shipment.DoesNotExist:
        return Response({"error": "Shipment not available for acceptance."}, status=status.HTTP_404_NOT_FOUND)
