import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

const SellerDashboard: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Seller Dashboard
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Typography>Seller Dashboard - Coming soon</Typography>
      </Paper>
    </Box>
  );
};

export default SellerDashboard;
