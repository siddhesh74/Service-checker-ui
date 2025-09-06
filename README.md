# Service Management Dashboard

A comprehensive React-based dashboard for managing third-party API services including IFSC, Pincode, GSTIN, Air Quality, and Public Holidays lookups.

## Features

- **Authentication System**: Secure JWT-based login and registration
- **Service Management**: Manual service checks for multiple APIs
- **Logging & Analytics**: Complete audit trail of all service requests
- **Data Export**: Export logs in Excel and CSV formats
- **Date Filtering**: Filter logs by date range and service type
- **Real-time Dashboard**: Live statistics and recent activity monitoring

## Supported Services

1. **Pincode Lookup** - Get location details by Indian postal codes
2. **IFSC Code Lookup** - Bank branch information retrieval
3. **GSTIN Validation** - GST identification number validation
4. **Air Quality Check** - Air quality index by city
5. **Public Holidays** - Holiday information by year and country

## Tech Stack

- **Frontend**: React 18, Axios, XLSX
- **Styling**: Custom CSS with responsive design
- **Build Tool**: Webpack 5
- **Authentication**: JWT tokens with localStorage

## Project Structure

```
src/
├── components/
│   ├── Auth.css              # Authentication styles
│   ├── Dashboard.css         # Dashboard styles
│   ├── Dashboard.js          # Main dashboard component
│   ├── Login.js              # Login component
│   ├── LogsTable.css         # Logs table styles
│   ├── LogsTable.js          # Logs display and filtering
│   ├── Register.js           # Registration component
│   ├── ServiceCheck.css      # Service check form styles
│   └── ServiceCheck.js       # Manual service check form
├── config/
│   └── api.js                # API configuration and endpoints
├── App.css                   # Global app styles
├── App.js                    # Main app component with routing
├── index.css                 # Global CSS reset
└── index.js                  # App entry point
```

## Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend API server running (see backend requirements)

### Frontend Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure API endpoint**:
   Update the API base URL in `src/config/api.js`:
   ```javascript
   const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
   ```

3. **Start development server**:
   ```bash
   npm start
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

### Backend Requirements

The frontend expects a backend API with the following endpoints:

#### Authentication Routes
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

#### Service Routes
- `POST /api/services/check` - Manual service check
- `GET /api/services/history` - Service check history

#### Logs Routes
- `GET /api/logs` - Get all logs with filtering
- `GET /api/logs/export/excel` - Export logs as Excel
- `GET /api/logs/export/csv` - Export logs as CSV

#### Direct Service Routes
- `GET /api/pincode/:pin` - Pincode lookup
- `GET /api/ifsc/:ifsc` - IFSC code lookup
- `GET /api/gstin/:gstin` - GSTIN validation
- `GET /api/air-quality` - Air quality check
- `GET /api/holidays/:year/:country?` - Public holidays

## Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Usage

### Authentication
1. Register a new account or login with existing credentials
2. JWT tokens are automatically stored and managed

### Dashboard
- View real-time statistics of service usage
- Monitor recent service check activity
- Overview of all available services

### Service Check
1. Select a service type from the dropdown
2. Enter the required value (pincode, IFSC, etc.)
3. Click "Check Service" to perform the lookup
4. View results and status

### Logs Management
1. Navigate to the Logs section
2. Use date filters to narrow down results
3. Filter by specific service types
4. Export filtered data in Excel or CSV format

## API Integration

The app uses Axios for HTTP requests with:
- Automatic JWT token attachment
- Request/response interceptors
- Error handling for expired tokens
- Configurable timeout settings

## Responsive Design

The dashboard is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile devices

## Security Features

- JWT token-based authentication
- Automatic token refresh handling
- Protected routes requiring authentication
- Secure API communication

## Development

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm run dev` - Start development server (alternative)

### Code Structure

- **Components**: Modular React components with dedicated CSS files
- **API Layer**: Centralized API configuration and endpoint management
- **State Management**: React hooks for local state management
- **Styling**: Custom CSS with modern design patterns

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details
