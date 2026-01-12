import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import AuthProvider from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import SellerDashboard from './pages/seller/Dashboard';
import PartnerDashboard from './pages/partner/Dashboard';
import ShipmentList from './pages/shipments/ShipmentList';
import ShipmentDetail from './pages/shipments/ShipmentDetail';
import CreateShipment from './pages/shipments/CreateShipment';
import TrackShipment from './pages/shipments/TrackShipment';
import Profile from './pages/Profile';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ReviewByToken from './pages/ReviewByToken';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/review/:token" element={<ReviewByToken />} />
              <Route path="/track/:trackingNumber" element={<TrackShipment />} />
              
              <Route path="/seller" element={
                <ProtectedRoute userType="seller">
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/seller/dashboard" replace />} />
                <Route path="dashboard" element={<SellerDashboard />} />
                <Route path="shipments" element={<ShipmentList />} />
                <Route path="shipments/create" element={<CreateShipment />} />
                <Route path="shipments/:id" element={<ShipmentDetail />} />
                <Route path="profile" element={<Profile />} />
              </Route>
              
              <Route path="/partner" element={
                <ProtectedRoute userType="partner">
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/partner/dashboard" replace />} />
                <Route path="dashboard" element={<PartnerDashboard />} />
                <Route path="shipments" element={<ShipmentList />} />
                <Route path="shipments/:id" element={<ShipmentDetail />} />
                <Route path="profile" element={<Profile />} />
              </Route>
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
