# Step 5: Shipment Models (`shipments/models.py`)

## Models to Create:

1. **Tag** - Categorization tags for shipments
2. **Shipment** - Main shipment model with all details
3. **ShipmentTracking** - Status update history
4. **ShipmentDocument** - File attachments
5. **DeliveryReview** - Ratings and feedback

Key Features:
- Auto-generated tracking numbers
- Status workflow (pending → delivered)
- OTP for delivery verification
- UUID review tokens for anonymous reviews
