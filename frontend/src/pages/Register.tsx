import React, { useState } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const Register: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
    company_name: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const userType = tabValue === 0 ? 'seller' : 'partner';
      await register({
        ...formData,
        user_type: userType,
      });
    } catch (err: any) {
      const errorData = err.response?.data;
      if (typeof errorData === 'object') {
        // Handle validation errors
        const errorMessages = Object.entries(errorData)
          .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
          .join('\n');
        setError(errorMessages);
      } else {
        setError(errorData?.detail || 'Registration failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderForm = (userType: 'seller' | 'partner') => (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
      <TextField
        margin="normal"
        required
        fullWidth
        name="username"
        label="Username"
        autoComplete="username"
        autoFocus
        value={formData.username}
        onChange={handleChange}
      />
      <TextField
        margin="normal"
        required
        fullWidth
        name="email"
        label="Email Address"
        autoComplete="email"
        value={formData.email}
        onChange={handleChange}
      />
      <TextField
        margin="normal"
        required
        fullWidth
        name="first_name"
        label="First Name"
        autoComplete="given-name"
        value={formData.first_name}
        onChange={handleChange}
      />
      <TextField
        margin="normal"
        required
        fullWidth
        name="last_name"
        label="Last Name"
        autoComplete="family-name"
        value={formData.last_name}
        onChange={handleChange}
      />
      <TextField
        margin="normal"
        required
        fullWidth
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        value={formData.password}
        onChange={handleChange}
      />
      <TextField
        margin="normal"
        required
        fullWidth
        name="password_confirm"
        label="Confirm Password"
        type="password"
        autoComplete="new-password"
        value={formData.password_confirm}
        onChange={handleChange}
      />
      <TextField
        margin="normal"
        fullWidth
        name="phone"
        label="Phone Number"
        autoComplete="tel"
        value={formData.phone}
        onChange={handleChange}
      />
      <TextField
        margin="normal"
        fullWidth
        multiline
        rows={3}
        name="address"
        label="Address"
        autoComplete="street-address"
        value={formData.address}
        onChange={handleChange}
      />
      {userType === 'seller' && (
        <TextField
          margin="normal"
          fullWidth
          name="company_name"
          label="Company Name"
          autoComplete="organization"
          value={formData.company_name}
          onChange={handleChange}
        />
      )}
      <Button
        type="submit"
        fullWidth
        variant="contained"
        sx={{ mt: 3, mb: 2 }}
        disabled={isLoading}
      >
        {isLoading ? <CircularProgress size={24} /> : `Register as ${userType === 'seller' ? 'Seller' : 'Delivery Partner'}`}
      </Button>
    </Box>
  );

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
          <Typography component="h1" variant="h4" align="center" gutterBottom>
            FastShip Registration
          </Typography>
          <Typography variant="body2" align="center" color="text.secondary">
            Create your account to start shipping or delivering
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mt: 2, whiteSpace: 'pre-line' }}>
              {error}
            </Alert>
          )}

          <Box sx={{ width: '100%', mt: 3 }}>
            <Tabs
              value={tabValue}
              onChange={(_, newValue) => setTabValue(newValue)}
              aria-label="registration tabs"
              centered
            >
              <Tab label="Register as Seller" />
              <Tab label="Register as Partner" />
            </Tabs>

            <TabPanel value={tabValue} index={0}>
              {renderForm('seller')}
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              {renderForm('partner')}
            </TabPanel>
          </Box>

          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="body2">
              Already have an account?{' '}
              <Button
                variant="text"
                onClick={() => navigate('/login')}
                sx={{ textTransform: 'none' }}
              >
                Sign In
              </Button>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Register;
