from django.db import models
from django.conf import settings
import uuid


class Tag(models.Model):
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

    tracking_number = models.CharField(max_length=50, unique=True)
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

    # Tracking
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    picked_up_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)

    tags = models.ManyToManyField(Tag, blank=True, related_name='shipments')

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
        if not self.tracking_number:
            import random
            import string
            self.tracking_number = ''.join(
                random.choices(string.ascii_uppercase + string.digits, k=12)
            )
        super().save(*args, **kwargs)


class ShipmentTracking(models.Model):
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
    shipment = models.OneToOneField(
        Shipment, on_delete=models.CASCADE, related_name='review')
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)])
    comment = models.TextField(blank=True, null=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews_given')
    reviewed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Review for {self.shipment.tracking_number} - {self.rating} stars"
