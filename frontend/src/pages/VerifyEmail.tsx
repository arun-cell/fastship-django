import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Container, Paper, Box, Typography, Alert, CircularProgress, Button } from '@mui/material';
import apiService from '../services/api';

const VerifyEmail: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!token) {
        setStatus('error');
        setMessage('Missing token.');
        return;
      }

      setStatus('loading');
      try {
        const res = await apiService.verifyEmail(token);
        if (cancelled) return;
        setStatus('success');
        setMessage(res?.message || 'Email verified successfully.');
      } catch (err: any) {
        if (cancelled) return;
        setStatus('error');
        setMessage(err?.response?.data?.error || 'Verification failed.');
      }
    }

    run();

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <Container component="main" maxWidth="sm">
      <Box sx={{ marginTop: 8 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography component="h1" variant="h4" gutterBottom>
            Verify Email
          </Typography>

          {status === 'loading' && (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
              <CircularProgress />
            </Box>
          )}

          {status === 'success' && (
            <Alert severity="success" sx={{ my: 2 }}>
              {message}
            </Alert>
          )}

          {status === 'error' && (
            <Alert severity="error" sx={{ my: 2 }}>
              {message}
            </Alert>
          )}

          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button variant="contained" onClick={() => navigate('/login')}>
              Go to Login
            </Button>
            <Button variant="outlined" onClick={() => navigate('/')}>Home</Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default VerifyEmail;
