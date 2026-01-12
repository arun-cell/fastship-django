# File-by-File Build Guide - Part 3 (Shipments App)

## Step 10: Shipments App - Models

### Step 10.1: Create shipments/models.py

**File:** `backend/shipments/models.py`

Replace the entire file with this:

```python
from django.db import models
from django.conf import settings
import uuid


class Tag(models.Model):
    """Tags for categorizing shipments"""
    TAG_CHOICES = [
        ('express', 'Express'),
        ('standard', 'Standard'),
        ('fragile', 'Fragile'),
        ('heavy', 'Heavy'),
        ('international', 'International'),
        ('domestic', 'Domestic'),
        ('temperature_controlled', 'Temperature Controlled'),
        ('gift', 'Gift'),
        ('return', 'Return'),
        ('documents', 'Documents'),
    ]

    name = models.CharField(max_length=50, unique=True, choices=TAG_CHOICES)
    instruction = models.CharField(max_length=200, blank=True, null=True)

    def __str__(self):
        return self.name


class Shipment(models.Model):
    """Main shipment model"""
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('picked_up', 'Picked Up'),
        ('in_transit', 'In Transit'),
        ('out_for_delivery', 'Out For Delivery'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    PRIORITY_CHOICES = [
        ('standard', 'Standard'),
        ('express', 'Express'),
        ('overnight', 'Overnight'),
    ]

    # Tracking
    tracking_number = models.CharField(max_length=50, unique=True)
    
    # Users
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='shipments',
    )
    delivery_partner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='deliveries',
    )

    # Sender information
    sender_name = models.CharField(max_length=200)
    sender_phone = models.CharField(max_length=20)
    sender_address = models.TextField()
    sender_city = models.CharField(max_length=100)
    sender_state = models.CharField(max_length=100)
    sender_pincode = models.CharField(max_length=10)

    # Recipient information
    recipient_name = models.CharField(max_length=200)
    recipient_phone = models.CharField(max_length=20)
    recipient_email = models.EmailField(blank=True, null=True)
    recipient_address = models.TextField()
    recipient_city = models.CharField(max_length=100)
    recipient_state = models.CharField(max_length=100)
    recipient_pincode = models.CharField(max_length=10)

    # Package details
    package_weight = models.DecimalField(max_digits=8, decimal_places=2)
    package_dimensions = models.CharField(max_length=100)  # "LxWxH" format
    package_description = models.TextField()
    package_value = models.DecimalField(max_digits=10, decimal_places=2)

    # Shipment details
    priority = models.CharField(
        max_length=20, choices=PRIORITY_CHOICES, default='standard')
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default='pending')
    estimated_delivery = models.DateTimeField(null=True, blank=True)
    actual_delivery = models.DateTimeField(null=True, blank=True)

    # Cost
    shipping_cost = models.DecimalField(max_digits=8, decimal_places=2)
    cod_amount = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    picked_up_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)

    # Relationships
    tags = models.ManyToManyField(Tag, blank=True, related_name='shipments')

    # Verification & Review
    delivery_otp = models.CharField(max_length=6, blank=True, null=True)
    review_token = models.UUIDField(
        default=uuid.uuid4, editable=False, unique=True)
    review_submitted_at = models.DateTimeField(blank=True, null=True)
    delivery_otp_created_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Shipment {self.tracking_number} - {self.status}"

    def save(self, *args, **kwargs):
        """Auto-generate tracking number if not set"""
        if not self.tracking_number:
            import random
            import string
            self.tracking_number = ''.join(
                random.choices(string.ascii_uppercase + string.digits, k=12)
            )
        super().save(*args, **kwargs)


class ShipmentTracking(models.Model):
    """Tracking history for shipments"""
    shipment = models.ForeignKey(
        Shipment, on_delete=models.CASCADE, related_name='tracking_updates')
    status = models.CharField(max_length=20, choices=Shipment.STATUS_CHOICES)
    location = models.CharField(max_length=200, blank=True, null=True)
    remarks = models.TextField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"Tracking for {self.shipment.tracking_number} - {self.status}"


class ShipmentDocument(models.Model):
    """Documents attached to shipments"""
    DOCUMENT_TYPES = [
        ('invoice', 'Invoice'),
        ('receipt', 'Receipt'),
        ('proof_of_delivery', 'Proof of Delivery'),
        ('insurance', 'Insurance'),
        ('other', 'Other'),
    ]

    shipment = models.ForeignKey(
        Shipment, on_delete=models.CASCADE, related_name='documents')
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES)
    document = models.FileField(upload_to='shipment_documents/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.get_document_type_display()} for {self.shipment.tracking_number}"


class DeliveryReview(models.Model):
    """Reviews for completed deliveries"""
    shipment = models.OneToOneField(
        Shipment, on_delete=models.CASCADE, related_name='review')
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)])
    comment = models.TextField(blank=True, null=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='reviews_given',
        null=True,  # Allow anonymous reviews
        blank=True,
    )
    reviewed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Review for {self.shipment.tracking_number} - {self.rating} stars"
```

**💡 Explanation:**
- `ForeignKey` creates many-to-one relationship (many shipments → one user)
- `ManyToManyField` allows shipments to have multiple tags
- `OneToOneField` ensures one review per shipment
- `save()` method auto-generates tracking numbers
- `UUIDField` creates unique tokens for anonymous reviews

---

## Step 11: Shipments App - Serializers

### Step 11.1: Create shipments/serializers.py

**File:** `backend/shipments/serializers.py`

Replace the entire file with this:

```python
from rest_framework import serializers
from .models import (
    DeliveryReview,
    Shipment,
    ShipmentDocument,
    ShipmentTracking,
    Tag,
)


class TagSerializer(serializers.ModelSerializer):
    """Serializer for tags"""
    class Meta:
        model = Tag
        fields = ('name', 'instruction')


class ShipmentSerializer(serializers.ModelSerializer):
    """Full shipment serializer with nested data"""
    seller_name = serializers.CharField(
        source='seller.get_full_name', read_only=True)
    delivery_partner_name = serializers.CharField(
        source='delivery_partner.get_full_name', read_only=True)
    tags = TagSerializer(many=True, read_only=True)

    class Meta:
        model = Shipment
        fields = '__all__'
        read_only_fields = (
            'tracking_number',
            'seller',
            'delivery_partner',
            'created_at',
            'updated_at',
        )


class ShipmentCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating shipments"""
    class Meta:
        model = Shipment
        exclude = ('tracking_number', 'seller', 'delivery_partner',
                   'created_at', 'updated_at', 'picked_up_at', 'delivered_at')

    def create(self, validated_data):
        """Set seller to current user"""
        request = self.context.get('request')
        validated_data['seller'] = request.user
        return super().create(validated_data)


class ShipmentTrackingSerializer(serializers.ModelSerializer):
    """Serializer for tracking updates"""
    class Meta:
        model = ShipmentTracking
        fields = '__all__'
        read_only_fields = ('timestamp',)


class ShipmentDocumentSerializer(serializers.ModelSerializer):
    """Serializer for shipment documents"""
    class Meta:
        model = ShipmentDocument
        fields = '__all__'
        read_only_fields = ('uploaded_at',)


class DeliveryReviewSerializer(serializers.ModelSerializer):
    """Serializer for delivery reviews"""
    class Meta:
        model = DeliveryReview
        fields = '__all__'
        read_only_fields = ('reviewed_by', 'reviewed_at')


class ShipmentUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating shipments"""
    class Meta:
        model = Shipment
        fields = ('status', 'delivery_partner',
                  'estimated_delivery', 'actual_delivery')


class TrackingSerializer(serializers.ModelSerializer):
    """Serializer for tracking with shipment details"""
    shipment_details = ShipmentSerializer(source='shipment', read_only=True)

    class Meta:
        model = ShipmentTracking
        fields = '__all__'
```

**💡 Explanation:**
- `source='seller.get_full_name'` gets related field method
- `exclude` removes fields from create serializer
- `read_only_fields` prevents modification via API
- Nested serializers show related objects

---

Continue to Part 4 for Views and URLs...
