import React, { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import apiService from '../../services/api';

type ShipmentStatus =
  | 'pending'
  | 'confirmed'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

interface Shipment {
  tracking_number: string;
  recipient_name: string;
  recipient_city: string;
  status: ShipmentStatus;
  created_at: string;
  estimated_delivery?: string | null;
}

interface TrackingUpdate {
  id: number;
  status: ShipmentStatus;
  location?: string | null;
  remarks?: string | null;
  timestamp: string;
}

const TrackShipment: React.FC = () => {
  const { trackingNumber } = useParams();
  const tn = trackingNumber || '';

  const query = useQuery({
    queryKey: ['public-track', tn],
    queryFn: () => apiService.publicTrackShipment(tn),
    enabled: !!tn,
  });

  const shipment: Shipment | null = query.data?.shipment ?? null;
  const tracking: TrackingUpdate[] = useMemo(() => {
    const t = query.data?.tracking;
    if (!Array.isArray(t)) return [];
    return t as TrackingUpdate[];
  }, [query.data]);

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Track Shipment
        </Typography>

        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Tracking Number: {tn}
          </Typography>

          {!tn ? <Alert severity="error">Missing tracking number.</Alert> : null}

          {query.isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <CircularProgress />
            </Box>
          ) : query.isError ? (
            <Alert severity="error">Unable to fetch tracking details.</Alert>
          ) : !shipment ? (
            <Alert severity="warning">Shipment not found.</Alert>
          ) : (
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body1">
                  Recipient: {shipment.recipient_name} ({shipment.recipient_city})
                </Typography>
                <Chip label={shipment.status.replace('_', ' ')} />
              </Box>

              <Divider />

              <Typography variant="subtitle1">Timeline</Typography>
              {tracking.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No tracking updates yet.
                </Typography>
              ) : (
                <Stack spacing={1}>
                  {tracking.map((u) => (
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
            </Stack>
          )}
        </Paper>
      </Box>
    </Container>
  );
};

export default TrackShipment;
