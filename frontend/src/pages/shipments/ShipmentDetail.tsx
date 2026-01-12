import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import apiService from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

type ShipmentStatus =
  | 'pending'
  | 'confirmed'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

interface Tag {
  name: string;
  instruction?: string | null;
}

interface Shipment {
  id: number;
  tracking_number: string;
  sender_name: string;
  sender_phone: string;
  sender_address: string;
  sender_city: string;
  sender_state: string;
  sender_pincode: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_email?: string | null;
  recipient_address: string;
  recipient_city: string;
  recipient_state: string;
  recipient_pincode: string;
  package_weight: string | number;
  package_dimensions: string;
  package_description: string;
  package_value: string | number;
  priority: string;
  status: ShipmentStatus;
  shipping_cost: string | number;
  cod_amount?: string | number | null;
  created_at: string;
  estimated_delivery?: string | null;
  delivered_at?: string | null;
  tags?: Tag[];
}

interface TrackingUpdate {
  id: number;
  status: ShipmentStatus;
  location?: string | null;
  remarks?: string | null;
  timestamp: string;
}

const ShipmentDetail: React.FC = () => {
  const { id } = useParams();
  const shipmentId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [updateStatus, setUpdateStatus] = useState<ShipmentStatus>('in_transit');
  const [updateLocation, setUpdateLocation] = useState('');
  const [updateRemarks, setUpdateRemarks] = useState('');
  const [otp, setOtp] = useState('');

  const [tagToAdd, setTagToAdd] = useState<string>('');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const shipmentQuery = useQuery({
    queryKey: ['shipment', shipmentId],
    queryFn: () => apiService.getShipment(shipmentId),
    enabled: Number.isFinite(shipmentId),
  });

  const shipment: Shipment | undefined = shipmentQuery.data;

  const trackingQuery = useQuery({
    queryKey: ['shipment-tracking', shipment?.tracking_number],
    queryFn: () => apiService.trackShipment(shipment!.tracking_number),
    enabled: !!shipment?.tracking_number,
  });

  const trackingUpdates: TrackingUpdate[] = useMemo(() => {
    const data = trackingQuery.data;
    if (!Array.isArray(data)) return [];
    return data as TrackingUpdate[];
  }, [trackingQuery.data]);

  const tagsQuery = useQuery({
    queryKey: ['tags'],
    queryFn: () => apiService.listTags(),
  });

  const allTags: Tag[] = useMemo(() => {
    const data = tagsQuery.data;
    if (!Array.isArray(data)) return [];
    return data as Tag[];
  }, [tagsQuery.data]);

  const addTagMutation = useMutation({
    mutationFn: (name: string) => apiService.addTag(shipmentId, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipment', shipmentId] });
    },
  });

  const removeTagMutation = useMutation({
    mutationFn: (name: string) => apiService.removeTag(shipmentId, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipment', shipmentId] });
    },
  });

  const trackingMutation = useMutation({
    mutationFn: (payload: any) => apiService.addTrackingUpdate(shipmentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipment', shipmentId] });
      queryClient.invalidateQueries({ queryKey: ['shipment-tracking', shipment?.tracking_number] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => apiService.cancelShipment(shipmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipment', shipmentId] });
      setCancelDialogOpen(false);
    },
  });

  if (shipmentQuery.isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (shipmentQuery.isError || !shipment) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Shipment Details
        </Typography>
        <Alert severity="error">Failed to load shipment.</Alert>
      </Box>
    );
  }

  const canManage =
    user?.user_type === 'seller' ||
    user?.user_type === 'partner';
  const isPartner = user?.user_type === 'partner';

  const tagOptions = allTags
    .map((t) => t.name)
    .filter((name) => !(shipment.tags || []).some((x) => x.name === name));

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">Shipment Details</Typography>
        <Stack direction="row" spacing={1}>
          {canManage && shipment.status !== 'cancelled' && shipment.status !== 'delivered' && (
            <Button variant="outlined" color="error" onClick={() => setCancelDialogOpen(true)}>
              Cancel Shipment
            </Button>
          )}
          <Button variant="outlined" onClick={() => navigate(-1)}>
            Back
          </Button>
        </Stack>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">{shipment.tracking_number}</Typography>
            <Chip label={shipment.status.replace('_', ' ')} />
          </Box>

          <Divider />

          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Recipient
            </Typography>
            <Typography variant="body2">Name: {shipment.recipient_name}</Typography>
            <Typography variant="body2">Phone: {shipment.recipient_phone}</Typography>
            {shipment.recipient_email ? (
              <Typography variant="body2">Email: {shipment.recipient_email}</Typography>
            ) : null}
            <Typography variant="body2">Address: {shipment.recipient_address}</Typography>
          </Box>

          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Package
            </Typography>
            <Typography variant="body2">{shipment.package_description}</Typography>
            <Typography variant="body2">Weight: {shipment.package_weight} kg</Typography>
            <Typography variant="body2">Dimensions: {shipment.package_dimensions}</Typography>
            <Typography variant="body2">Priority: {shipment.priority}</Typography>
          </Box>

          <Divider />

          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Tags
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
              {(shipment.tags || []).length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No tags
                </Typography>
              ) : (
                (shipment.tags || []).map((t) => (
                  <Chip
                    key={t.name}
                    label={t.name}
                    onDelete={canManage ? () => removeTagMutation.mutate(t.name) : undefined}
                  />
                ))
              )}
            </Stack>

            {canManage && (
              <Box sx={{ display: 'flex', gap: 2, mt: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                <FormControl sx={{ minWidth: 220 }}>
                  <InputLabel>Add Tag</InputLabel>
                  <Select
                    value={tagToAdd}
                    label="Add Tag"
                    onChange={(e) => setTagToAdd(e.target.value)}
                  >
                    <MenuItem value="">None</MenuItem>
                    {tagOptions.map((t) => (
                      <MenuItem value={t} key={t}>
                        {t}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button
                  variant="contained"
                  disabled={!tagToAdd || addTagMutation.isPending}
                  onClick={() => {
                    addTagMutation.mutate(tagToAdd);
                    setTagToAdd('');
                  }}
                >
                  Add
                </Button>
              </Box>
            )}
          </Box>

          <Divider />

          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Tracking Timeline
            </Typography>

            {trackingQuery.isLoading ? (
              <CircularProgress size={24} />
            ) : trackingQuery.isError ? (
              <Alert severity="error">Failed to load tracking updates.</Alert>
            ) : trackingUpdates.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No updates yet
              </Typography>
            ) : (
              <Stack spacing={1}>
                {trackingUpdates.map((u) => (
                  <Paper key={u.id} variant="outlined" sx={{ p: 1.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {u.status.replace('_', ' ')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(u.timestamp).toLocaleString()}
                    </Typography>
                    {u.location ? <Typography variant="body2">{u.location}</Typography> : null}
                    {u.remarks ? (
                      <Typography variant="body2" color="text.secondary">
                        {u.remarks}
                      </Typography>
                    ) : null}
                  </Paper>
                ))}
              </Stack>
            )}
          </Box>

          {isPartner && (
            <>
              <Divider />
              <Box>
                <Typography variant="subtitle1" gutterBottom>
                  Update Status (Partner)
                </Typography>

                {trackingMutation.isError ? (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {(trackingMutation.error as any)?.response?.data?.error ||
                      'Failed to update status.'}
                  </Alert>
                ) : null}

                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                  <FormControl sx={{ minWidth: 220 }}>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={updateStatus}
                      label="Status"
                      onChange={(e) => setUpdateStatus(e.target.value as ShipmentStatus)}
                    >
                      <MenuItem value="picked_up">Picked Up</MenuItem>
                      <MenuItem value="in_transit">In Transit</MenuItem>
                      <MenuItem value="out_for_delivery">Out For Delivery</MenuItem>
                      <MenuItem value="delivered">Delivered</MenuItem>
                    </Select>
                  </FormControl>

                  <TextField
                    label="Location"
                    value={updateLocation}
                    onChange={(e) => setUpdateLocation(e.target.value)}
                    sx={{ minWidth: 220 }}
                  />

                  <TextField
                    label="Remarks"
                    value={updateRemarks}
                    onChange={(e) => setUpdateRemarks(e.target.value)}
                    sx={{ minWidth: 260 }}
                  />

                  {updateStatus === 'delivered' ? (
                    <TextField
                      label="Delivery OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      sx={{ minWidth: 180 }}
                    />
                  ) : null}

                  <Button
                    variant="contained"
                    disabled={
                      trackingMutation.isPending ||
                      (updateStatus === 'delivered' && !otp)
                    }
                    onClick={() => {
                      const payload: any = {
                        status: updateStatus,
                        location: updateLocation || undefined,
                        remarks: updateRemarks || undefined,
                      };
                      if (updateStatus === 'delivered') {
                        payload.otp = otp;
                      }
                      trackingMutation.mutate(payload);
                    }}
                  >
                    {trackingMutation.isPending ? 'Updating...' : 'Submit Update'}
                  </Button>
                </Box>

                {updateStatus === 'out_for_delivery' ? (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    This will generate an OTP and notify the recipient (email/SMS if configured).
                  </Typography>
                ) : null}
              </Box>
            </>
          )}
        </Stack>
      </Paper>

      {/* Cancel Shipment Confirmation Dialog */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
        <DialogTitle>Cancel Shipment</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to cancel shipment {shipment.tracking_number}? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>Back</Button>
          <Button
            onClick={() => cancelMutation.mutate()}
            color="error"
            disabled={cancelMutation.isPending}
          >
            {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Shipment'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ShipmentDetail;
