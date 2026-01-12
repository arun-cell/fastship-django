import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Grid,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Pagination,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LocalShipping, Search, Add, Visibility } from '@mui/icons-material';
import apiService from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface Shipment {
  id: number;
  tracking_number: string;
  sender_name: string;
  recipient_name: string;
  status: string;
  priority: string;
  shipping_cost: number;
  created_at: string;
  estimated_delivery?: string;
}

const ShipmentList: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: shipmentsData, isLoading, error, refetch } = useQuery({
    queryKey: ['shipments', page, search, statusFilter, priorityFilter],
    queryFn: () => apiService.getShipments({
      page,
      search: search || undefined,
      status: statusFilter || undefined,
      priority: priorityFilter || undefined,
    }),
  });

  const shipments = shipmentsData?.results || [];
  const totalPages = shipmentsData?.count ? Math.ceil(shipmentsData.count / 20) : 1;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'success';
      case 'in_transit':
        return 'info';
      case 'out_for_delivery':
        return 'warning';
      case 'picked_up':
        return 'warning';
      case 'confirmed':
        return 'primary';
      case 'pending':
        return 'default';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'overnight':
        return 'error';
      case 'express':
        return 'warning';
      case 'standard':
        return 'primary';
      default:
        return 'default';
    }
  };

  if (error) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Shipments
        </Typography>
        <Alert severity="error">
          Failed to load shipments. Please try again.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Shipments
        </Typography>
        {user?.user_type === 'seller' && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/seller/shipments/create')}
          >
            Create Shipment
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search shipments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: <Search sx={{ mr: 1, color: 'action.active' }} />,
          }}
          sx={{ minWidth: 200 }}
        />
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="confirmed">Confirmed</MenuItem>
            <MenuItem value="picked_up">Picked Up</MenuItem>
            <MenuItem value="in_transit">In Transit</MenuItem>
            <MenuItem value="out_for_delivery">Out For Delivery</MenuItem>
            <MenuItem value="delivered">Delivered</MenuItem>
            <MenuItem value="cancelled">Cancelled</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Priority</InputLabel>
          <Select
            value={priorityFilter}
            label="Priority"
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="standard">Standard</MenuItem>
            <MenuItem value="express">Express</MenuItem>
            <MenuItem value="overnight">Overnight</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {shipments.length === 0 ? (
            <Box sx={{ textAlign: 'center', mt: 4 }}>
              <Typography variant="h6" color="text.secondary">
                No shipments found
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {shipments.map((shipment: Shipment) => (
                <Grid item xs={12} sm={6} lg={4} key={shipment.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="h6" component="h2">
                          {shipment.tracking_number}
                        </Typography>
                        <Chip
                          label={shipment.status.replace('_', ' ')}
                          color={getStatusColor(shipment.status)}
                          size="small"
                        />
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        From: {shipment.sender_name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        To: {shipment.recipient_name}
                      </Typography>
                      
                      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
                        <Chip
                          label={shipment.priority}
                          color={getPriorityColor(shipment.priority)}
                          size="small"
                        />
                        <Typography variant="body2" color="text.secondary">
                          ${shipment.shipping_cost}
                        </Typography>
                      </Box>
                      
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                        Created: {new Date(shipment.created_at).toLocaleDateString()}
                      </Typography>
                      {shipment.estimated_delivery && (
                        <Typography variant="caption" color="text.secondary">
                          Est. Delivery: {new Date(shipment.estimated_delivery).toLocaleDateString()}
                        </Typography>
                      )}
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        startIcon={<Visibility />}
                        onClick={() => navigate(
                          user?.user_type === 'seller' 
                            ? `/seller/shipments/${shipment.id}`
                            : `/partner/shipments/${shipment.id}`
                        )}
                      >
                        View Details
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(_, newPage) => setPage(newPage)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default ShipmentList;
