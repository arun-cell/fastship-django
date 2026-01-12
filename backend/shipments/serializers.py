from rest_framework import serializers
from .models import (
    DeliveryReview,
    Shipment,
    ShipmentDocument,
    ShipmentTracking,
    Tag,
)


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ('name', 'instruction')


class ShipmentSerializer(serializers.ModelSerializer):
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
    class Meta:
        model = Shipment
        exclude = ('tracking_number', 'seller', 'delivery_partner',
                   'created_at', 'updated_at', 'picked_up_at', 'delivered_at')

    def create(self, validated_data):
        request = self.context.get('request')
        validated_data['seller'] = request.user
        return super().create(validated_data)


class ShipmentTrackingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShipmentTracking
        fields = '__all__'
        read_only_fields = ('timestamp',)


class ShipmentDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShipmentDocument
        fields = '__all__'
        read_only_fields = ('uploaded_at',)


class DeliveryReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliveryReview
        fields = '__all__'
        read_only_fields = ('reviewed_by', 'reviewed_at')


class ShipmentUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Shipment
        fields = ('status', 'delivery_partner',
                  'estimated_delivery', 'actual_delivery')


class TrackingSerializer(serializers.ModelSerializer):
    shipment_details = ShipmentSerializer(source='shipment', read_only=True)

    class Meta:
        model = ShipmentTracking
        fields = '__all__'
