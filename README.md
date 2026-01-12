<<<<<<< HEAD
# FastShip - Django + React Delivery Management System

A comprehensive delivery management system built with Django REST API backend and React frontend.

## Features

### Backend (Django)
- **User Management**: Custom user model with seller and delivery partner roles
- **Authentication**: JWT-based authentication with token refresh
- **Shipment Management**: Complete CRUD operations for shipments
- **Real-time Tracking**: Shipment status updates and tracking history
- **Profile Management**: Separate profiles for sellers and delivery partners
- **API Documentation**: RESTful API with comprehensive endpoints
- **Database Support**: PostgreSQL (configurable) with SQLite for development

### Frontend (React + TypeScript)
- **Modern UI**: Material-UI components with responsive design
- **Authentication**: Secure login/register with role-based access
- **Dashboard**: Separate dashboards for sellers and delivery partners
- **Shipment Management**: Create, track, and manage shipments
- **Real-time Updates**: Live status updates and notifications
- **Routing**: Protected routes with role-based navigation

## Project Structure

```
fastship-django/
├── backend/                 # Django REST API
│   ├── accounts/           # User management app
│   ├── shipments/          # Shipment management app
│   ├── fastship/          # Main project settings
│   ├── venv/              # Python virtual environment
│   └── .env               # Environment variables
├── frontend/               # React TypeScript app
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts (Auth)
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service layer
│   │   └── App.tsx        # Main app component
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Python 3.8+
- Node.js 14+
- PostgreSQL (optional, uses SQLite by default)

### Backend Setup

1. **Create and activate virtual environment:**
   ```bash
   cd backend
   python -m venv venv
   
   # Windows
   .\venv\Scripts\activate
   
   # Linux/Mac
   source venv/bin/activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Run migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create superuser:**
   ```bash
   python manage.py createsuperuser
   ```

6. **Start development server:**
   ```bash
   python manage.py runserver
   ```

### Frontend Setup

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   echo "REACT_APP_API_URL=http://localhost:8000/api" > .env
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/accounts/register/` - User registration
- `POST /api/accounts/login/` - User login
- `POST /api/accounts/logout/` - User logout
- `GET /api/accounts/profile/` - Get user profile
- `PATCH /api/accounts/profile/` - Update user profile

### Shipments
- `GET /api/shipments/` - List shipments (filtered by user role)
- `POST /api/shipments/` - Create new shipment
- `GET /api/shipments/{id}/` - Get shipment details
- `PATCH /api/shipments/{id}/` - Update shipment
- `DELETE /api/shipments/{id}/` - Delete shipment
- `GET /api/shipments/track/{tracking_number}/` - Track shipment
- `POST /api/shipments/{id}/tracking/` - Add tracking update
- `GET /api/shipments/available/` - Get available shipments (partners only)
- `POST /api/shipments/{id}/accept/` - Accept shipment (partners only)

### Profiles
- `GET /api/accounts/seller/profile/` - Get seller profile
- `PATCH /api/accounts/seller/profile/` - Update seller profile
- `GET /api/accounts/partner/profile/` - Get partner profile
- `PATCH /api/accounts/partner/profile/` - Update partner profile
- `PATCH /api/accounts/partner/location/` - Update partner location

## User Roles

### Seller
- Create and manage shipments
- Track shipment status
- View shipment history
- Manage company profile

### Delivery Partner
- View available shipments
- Accept delivery assignments
- Update shipment status
- Track delivery progress
- Manage vehicle and location information

## Environment Variables

### Backend (.env)
```env
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (optional, defaults to SQLite)
DB_NAME=fastship_django
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=noreply@fastship.com

# Twilio Configuration
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890

# Redis (for Celery)
REDIS_URL=redis://localhost:6379/0
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8000/api
```

## Development

### Running Tests
```bash
# Backend
cd backend
python manage.py test

# Frontend
cd frontend
npm test
```

### Code Formatting
```bash
# Backend
pip install black flake8
black .
flake8 .

# Frontend
npm run lint
npm run format
```

## Deployment

### Backend Production
1. Set `DEBUG=False` in production settings
2. Configure production database
3. Set up proper CORS origins
4. Use environment variables for sensitive data
5. Set up static file serving

### Frontend Production
1. Build the app: `npm run build`
2. Serve static files with nginx or similar
3. Configure API URL for production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue on the GitHub repository.
=======
# fastship-django
>>>>>>> c9ed12486bd257606e1b42ac9e0addc6ed9b92ec
