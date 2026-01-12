# Step 6: Shipment API (`shipments/views.py`)

## API Endpoints:

1. **ShipmentListCreateView** - List/Create shipments
2. **ShipmentDetailView** - Get/Update/Delete shipment
3. **add_tracking_update** - Update shipment status
4. **track_shipment** - Get tracking history (authenticated)
5. **public_track_shipment** - Public tracking by number
6. **available_shipments** - List unassigned shipments
7. **accept_shipment** - Partner accepts delivery
8. **cancel_shipment** - Cancel before delivery
9. **review_by_token** - Anonymous review submission

Key Features:
- Auto-assignment of delivery partners
- OTP generation for delivery
- Role-based filtering
- Filtering, searching, ordering support
