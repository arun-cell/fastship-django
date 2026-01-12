import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save } from '@mui/icons-material';
import apiService from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const CreateShipment: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    // Sender information
    sender_name: '',
    sender_phone: '',
    sender_address: '',
    sender_city: '',
    sender_state: '',
    sender_pincode: '',
    
    // Recipient information
    recipient_name: '',
    recipient_phone: '',
    recipient_email: '',
    recipient_address: '',
    recipient_city: '',
    recipient_state: '',
    recipient_pincode: '',
    
    // Package details
    package_weight: '',
    package_dimensions: '',
    package_description: '',
    package_value: '',
    
    // Shipment details
    priority: 'standard',
    shipping_cost: '',
    cod_amount: '',
  });

  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const createShipmentMutation = useMutation({
    mutationFn: apiService.createShipment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      navigate('/seller/shipments');
    },
    onError: (err: any) => {
      const errorData = err.response?.data;
      if (typeof errorData === 'object') {
        const errorMessages = Object.entries(errorData)
          .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
          .join('\n');
        setError(errorMessages);
      } else {
        setError(errorData?.detail || 'Failed to create shipment. Please try again.');
      }
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate required fields
    const requiredFields = [
      'sender_name', 'sender_phone', 'sender_address', 'sender_city', 'sender_state', 'sender_pincode',
      'recipient_name', 'recipient_phone', 'recipient_address', 'recipient_city', 'recipient_state', 'recipient_pincode',
      'package_weight', 'package_dimensions', 'package_description', 'package_value', 'shipping_cost'
    ];

    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData]);
    if (missingFields.length > 0) {
      setError(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    // Convert numeric fields
    const shipmentData = {
      ...formData,
      package_weight: parseFloat(formData.package_weight),
      package_value: parseFloat(formData.package_value),
      shipping_cost: parseFloat(formData.shipping_cost),
      cod_amount: formData.cod_amount ? parseFloat(formData.cod_amount) : null,
    };

    createShipmentMutation.mutate(shipmentData);
  };

  const calculateShippingCost = () => {
    const weight = parseFloat(formData.package_weight) || 0;
    const baseCost = 10;
    const weightCost = weight * 2;
    const priorityMultiplier = formData.priority === 'overnight' ? 2 : formData.priority === 'express' ? 1.5 : 1;
    const totalCost = (baseCost + weightCost) * priorityMultiplier;
    
    setFormData(prev => ({
      ...prev,
      shipping_cost: totalCost.toFixed(2),
    }));
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Create New Shipment
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} style={{ whiteSpace: 'pre-line' }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit}>
          <Typography variant="h6" gutterBottom>
            Sender Information
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
              <TextField
                required
                fullWidth
                label="Sender Name"
                name="sender_name"
                value={formData.sender_name}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
              <TextField
                required
                fullWidth
                label="Sender Phone"
                name="sender_phone"
                value={formData.sender_phone}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 100%' }}>
              <TextField
                required
                fullWidth
                multiline
                rows={2}
                label="Sender Address"
                name="sender_address"
                value={formData.sender_address}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Sender City"
                name="sender_city"
                value={formData.sender_city}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Sender State"
                name="sender_state"
                value={formData.sender_state}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Sender Pincode"
                name="sender_pincode"
                value={formData.sender_pincode}
                onChange={handleChange}
              />
            </Box>
          </Box>

          <Typography variant="h6" gutterBottom>
            Recipient Information
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
              <TextField
                required
                fullWidth
                label="Recipient Name"
                name="recipient_name"
                value={formData.recipient_name}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
              <TextField
                required
                fullWidth
                label="Recipient Phone"
                name="recipient_phone"
                value={formData.recipient_phone}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
              <TextField
                fullWidth
                label="Recipient Email"
                name="recipient_email"
                type="email"
                value={formData.recipient_email}
                onChange={handleChange}
                helperText="Optional (used for delivery notifications)"
              />
            </Box>
            <Box sx={{ flex: '1 1 100%' }}>
              <TextField
                required
                fullWidth
                multiline
                rows={2}
                label="Recipient Address"
                name="recipient_address"
                value={formData.recipient_address}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Recipient City"
                name="recipient_city"
                value={formData.recipient_city}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Recipient State"
                name="recipient_state"
                value={formData.recipient_state}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Recipient Pincode"
                name="recipient_pincode"
                value={formData.recipient_pincode}
                onChange={handleChange}
              />
            </Box>
          </Box>

          <Typography variant="h6" gutterBottom>
            Package Details
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Weight (kg)"
                name="package_weight"
                type="number"
                inputProps={{ min: 0, step: 0.1 }}
                value={formData.package_weight}
                onChange={handleChange}
                onBlur={calculateShippingCost}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Dimensions (LxWxH cm)"
                name="package_dimensions"
                placeholder="e.g., 30x20x15"
                value={formData.package_dimensions}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Package Value ($)"
                name="package_value"
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
                value={formData.package_value}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
              <TextField
                required
                fullWidth
                label="Shipping Cost ($)"
                name="shipping_cost"
                type="number"
                inputProps={{ min: 0, step: 0.01, readOnly: true }}
                value={formData.shipping_cost}
                onChange={handleChange}
              />
            </Box>
            <Box sx={{ flex: '1 1 100%' }}>
              <TextField
                required
                fullWidth
                multiline
                rows={3}
                label="Package Description"
                name="package_description"
                value={formData.package_description}
                onChange={handleChange}
              />
            </Box>
          </Box>

          <Typography variant="h6" gutterBottom>
            Shipment Options
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select
                  name="priority"
                  value={formData.priority}
                  label="Priority"
                  onChange={(e) => {
                    handleChange(e as any);
                    calculateShippingCost();
                  }}
                >
                  <MenuItem value="standard">Standard (3-5 days)</MenuItem>
                  <MenuItem value="express">Express (1-2 days)</MenuItem>
                  <MenuItem value="overnight">Overnight (Next day)</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
              <TextField
                fullWidth
                label="COD Amount ($)"
                name="cod_amount"
                type="number"
                inputProps={{ min: 0, step: 0.01 }}
                value={formData.cod_amount}
                onChange={handleChange}
                helperText="Leave empty for prepaid shipments"
              />
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/seller/shipments')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={createShipmentMutation.isPending ? <CircularProgress size={20} /> : <Save />}
              disabled={createShipmentMutation.isPending}
            >
              {createShipmentMutation.isPending ? 'Creating...' : 'Create Shipment'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default CreateShipment;
