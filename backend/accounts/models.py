from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    USER_TYPE_CHOICES = [
        ('seller', 'Seller'),
        ('partner', 'Delivery Partner'),
    ]

    user_type = models.CharField(max_length=10, choices=USER_TYPE_CHOICES)
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    company_name = models.CharField(max_length=200, blank=True, null=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.username} ({self.get_user_type_display()})"


class SellerProfile(models.Model):
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name='seller_profile')
    business_license = models.CharField(max_length=100, blank=True, null=True)
    tax_id = models.CharField(max_length=50, blank=True, null=True)
    payment_method = models.CharField(max_length=50, default='bank_transfer')
    bank_account = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return f"Seller Profile: {self.user.username}"


class DeliveryPartnerProfile(models.Model):
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name='partner_profile')
    vehicle_type = models.CharField(
        max_length=50,
        choices=[
            ('bike', 'Motorcycle'),
            ('car', 'Car'),
            ('van', 'Van'),
            ('truck', 'Truck'),
        ],
        default='bike',
    )
    vehicle_number = models.CharField(max_length=20, blank=True, null=True)
    license_number = models.CharField(max_length=50, blank=True, null=True)
    is_available = models.BooleanField(default=True)
    current_location_lat = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True)
    current_location_lng = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=5.00)
    total_deliveries = models.IntegerField(default=0)

    def __str__(self):
        return f"Partner Profile: {self.user.username}"
