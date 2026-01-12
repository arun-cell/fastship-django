import React from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Card,
  CardContent,
  CardActions,
  Grid,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { LocalShipping, Speed, Security } from '@mui/icons-material';

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 8, mb: 4 }}>
        <Typography
          component="h1"
          variant="h2"
          align="center"
          color="text.primary"
          gutterBottom
        >
          Welcome to FastShip
        </Typography>
        <Typography variant="h5" align="center" color="text.secondary" paragraph>
          Your trusted delivery management system for seamless shipping and tracking
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/login')}
            sx={{ mx: 1 }}
          >
            Get Started
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/track/123456789')}
            sx={{ mx: 1 }}
          >
            Track Shipment
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, mt: 4 }}>
        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <LocalShipping sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
              <Typography gutterBottom variant="h5" component="h2">
                Easy Shipping
              </Typography>
              <Typography>
                Submit shipments effortlessly with our intuitive interface. Track your packages in real-time from pickup to delivery.
              </Typography>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Speed sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
              <Typography gutterBottom variant="h5" component="h2">
                Fast Delivery
              </Typography>
              <Typography>
                Our network of delivery partners ensures quick and reliable delivery. Choose from standard, express, or overnight shipping.
              </Typography>
            </CardContent>
          </Card>
        </Box>
        <Box sx={{ flex: '1 1 300px', minWidth: '250px' }}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Security sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
              <Typography gutterBottom variant="h5" component="h2">
                Secure Tracking
              </Typography>
              <Typography>
                Track your shipments with detailed updates. Get notifications via email and SMS at every step of the delivery process.
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Box sx={{ mt: 8, mb: 4 }}>
        <Paper
          sx={{
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            backgroundColor: 'primary.main',
            color: 'white',
          }}
        >
          <Typography component="h2" variant="h3" gutterBottom>
            Join Our Platform
          </Typography>
          <Typography variant="h5" paragraph>
            Whether you're a seller looking to ship products or a delivery partner wanting to earn, FastShip has you covered.
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              color="secondary"
              size="large"
              onClick={() => navigate('/register')}
              sx={{ mx: 1 }}
            >
              Register as Seller
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              size="large"
              onClick={() => navigate('/register')}
              sx={{ mx: 1 }}
            >
              Register as Partner
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Home;
