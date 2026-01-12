import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Rating,
  Alert,
  CircularProgress,
  Stack,
} from '@mui/material';
import { useQuery, useMutation } from '@tanstack/react-query';
import apiService from '../services/api';

interface ShipmentBasic {
  id: number;
  tracking_number: string;
  recipient_name: string;
  recipient_email?: string;
  status: string;
}

const ReviewByToken: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const shipmentQuery = useQuery({
    queryKey: ['review-token', token],
    queryFn: () => apiService.getReviewByToken(token!),
    enabled: !!token,
  });

  const submitMutation = useMutation({
    mutationFn: (data: { rating: number; comment?: string }) =>
      apiService.submitReviewByToken(token!, data.rating, data.comment),
    onSuccess: () => {
      setSubmitted(true);
    },
  });

  const shipment: ShipmentBasic | undefined = shipmentQuery.data?.shipment;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    submitMutation.mutate({ rating, comment: comment.trim() || undefined });
  };

  if (shipmentQuery.isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (shipmentQuery.isError || !shipment) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4, p: 2 }}>
        <Alert severity="error">
          Invalid or expired review link.
        </Alert>
      </Box>
    );
  }

  if (submitted) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4, p: 2 }}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom>
            Thank You!
          </Typography>
          <Typography variant="body1">
            Your review for shipment {shipment.tracking_number} has been submitted successfully.
          </Typography>
          <Button variant="outlined" sx={{ mt: 2 }} onClick={() => navigate('/')}>
            Go to Home
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4, p: 2 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Review Your Delivery
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Shipment: {shipment.tracking_number} to {shipment.recipient_name}
        </Typography>

        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <Box>
              <Typography component="legend">How was your delivery?</Typography>
              <Rating
                name="rating"
                value={rating}
                onChange={(_e, newValue) => setRating(newValue ?? 0)}
                size="large"
              />
            </Box>

            <TextField
              label="Comments (optional)"
              multiline
              rows={4}
              fullWidth
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
            />

            {submitMutation.isError && (
              <Alert severity="error">
                Failed to submit review. Please try again.
              </Alert>
            )}

            <Button
              type="submit"
              variant="contained"
              disabled={rating === 0 || submitMutation.isPending}
              sx={{ alignSelf: 'flex-start' }}
            >
              {submitMutation.isPending ? 'Submitting...' : 'Submit Review'}
            </Button>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
};

export default ReviewByToken;
