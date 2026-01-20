# Frontend - Rota Management System

React-based frontend application for the Rota (Shift) Management System. Built with React 19, Vite, and Tailwind CSS.

## Tech Stack

- **React 19** - UI library
- **Vite 7** - Build tool and dev server
- **React Router 7** - Client-side routing
- **Tailwind CSS 3** - Utility-first CSS framework
- **Axios** - HTTP client for API calls
- **date-fns** - Date manipulation library
- **React Icons** - Icon library
- **Vitest** - Testing framework
- **MSW** - API mocking for tests

## Features

- 🔐 **Authentication**: Login/logout with Laravel Sanctum
- 👥 **Employee Management**: Create, view, update, and manage employees
- 📅 **Shift Management**: Create, view, and manage work shifts
- 🗓️ **Rota View**: Calendar and list views for shift assignments
- ⚙️ **Settings Management**: System-wide settings configuration
- 👤 **User Profile**: Profile management
- 🎨 **Responsive Design**: Mobile-friendly UI with Tailwind CSS
- ✅ **Form Validation**: Client-side validation for all forms
- 🔄 **Real-time Updates**: Context-based state management

## Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8000` (default)

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

Or use the npm script from root:
```bash
npm run setup
```

3. Create `.env` file (if not exists):
```bash
echo "VITE_API_URL=http://localhost:8000/api" > .env
```

## Environment Variables

Create a `.env` file in the `frontend` directory with the following variables:

```env
VITE_API_URL=http://localhost:8000/api
```

- `VITE_API_URL`: Base URL for the backend API (required)

## Available Scripts

### Development

```bash
# Start development server (runs on http://localhost:5173)
npm run dev
```

### Building

```bash
# Build for production (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

### Testing

```bash
# Run tests in watch mode
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

### Setup

```bash
# Install dependencies
npm run setup
```

## Project Structure

```
frontend/
├── public/                 # Static assets
│   └── vite.svg
├── src/
│   ├── components/        # React components
│   │   ├── auth/         # Authentication components
│   │   │   ├── Login.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── employees/    # Employee management components
│   │   │   ├── EmployeeForm.jsx
│   │   │   ├── EmployeesList.jsx
│   │   │   ├── EmployeeView.jsx
│   │   │   ├── EmployeeHoursLimits.jsx
│   │   │   └── EmployeeShiftLimits.jsx
│   │   ├── shifts/       # Shift management components
│   │   │   ├── ShiftForm.jsx
│   │   │   ├── ShiftsList.jsx
│   │   │   └── ShiftView.jsx
│   │   ├── rota/         # Rota/calendar components
│   │   │   ├── RotaView.jsx
│   │   │   ├── CalendarView.jsx
│   │   │   └── AssignShiftModal.jsx
│   │   ├── settings/     # Settings components
│   │   │   └── SettingsPage.jsx
│   │   ├── profile/      # Profile components
│   │   │   └── ProfilePage.jsx
│   │   ├── layout/       # Layout components
│   │   │   └── AppLayout.jsx
│   │   ├── shared/       # Shared/reusable components
│   │   │   └── TimeInput.jsx
│   │   └── Dashboard.jsx # Main dashboard component
│   ├── contexts/         # React Context providers
│   │   ├── AuthContext.jsx      # Authentication state
│   │   └── SettingsContext.jsx  # Settings state
│   ├── services/         # API service functions
│   │   ├── api.js        # Axios instance configuration
│   │   ├── auth.js       # Authentication API calls
│   │   ├── employees.js  # Employee API calls
│   │   ├── shifts.js     # Shift API calls
│   │   ├── rota.js       # Rota API calls
│   │   └── settings.js   # Settings API calls
│   ├── utils/            # Utility functions
│   ├── test/             # Test setup and utilities
│   │   ├── setup.js      # Vitest configuration
│   │   └── helpers.jsx   # Test helpers
│   ├── App.jsx           # Main app component with routes
│   ├── main.jsx          # Application entry point
│   ├── App.css           # Global app styles
│   └── index.css         # Global styles and Tailwind imports
├── index.html            # HTML template
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind CSS configuration
├── postcss.config.js     # PostCSS configuration
└── package.json          # Dependencies and scripts
```

## Development

### Starting the Dev Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173` by default.

### Hot Module Replacement (HMR)

Vite provides instant HMR, so changes to your components will be reflected immediately without a full page reload.

### Routing

The application uses React Router for client-side routing. Main routes include:

- `/login` - Login page
- `/dashboard` - Main dashboard (default tab: rota)
- `/rota` - Rota view
- `/employees` - Employee management
- `/shifts` - Shift management
- `/settings` - Settings page
- `/profile` - User profile
- `/shift/:id` - Individual shift view
- `/employee/:id` - Individual employee view

### State Management

The application uses React Context for state management:

- **AuthContext**: Handles user authentication, login, logout, and user session
- **SettingsContext**: Manages global application settings

### API Integration

All API calls are made through service functions in the `src/services/` directory. The `api.js` file configures Axios with:

- Base URL from environment variables
- Request interceptors for authentication tokens
- Response interceptors for error handling
- Automatic CSRF cookie handling

## Testing

Tests are written using Vitest and React Testing Library.

### Running Tests

```bash
# Run tests in watch mode
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

### Test Structure

Tests are co-located with components using the `.test.jsx` naming convention:
- `Login.test.jsx`
- `PrivateRoute.test.jsx`
- `EmployeesList.test.jsx`
- etc.

### Mock Service Worker (MSW)

The project uses MSW for API mocking in tests. API responses are mocked to enable isolated component testing.

## Building for Production

### Build Command

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

This serves the production build locally for testing.

### Environment Variables in Build

Only environment variables prefixed with `VITE_` are exposed to the client-side code. Make sure to prefix any custom environment variables.

## Integration with Backend

The frontend communicates with the Laravel backend API. Ensure:

1. The backend is running on the URL specified in `VITE_API_URL`
2. CORS is properly configured on the backend to allow requests from the frontend
3. Laravel Sanctum is set up for authentication

### Authentication Flow

1. User logs in via `/login`
2. Backend returns a token and sets a cookie
3. Token is stored in memory (via AuthContext)
4. Protected routes check authentication status
5. API requests include the token in headers

## Styling

The application uses Tailwind CSS for styling. Configuration is in `tailwind.config.js`.

### Custom Utilities

Add custom Tailwind utilities or extend the default theme in `tailwind.config.js`.

### Global Styles

Global styles and Tailwind directives are in `src/index.css`.

## Browser Support

Modern browsers that support ES6+:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Port Already in Use

If port 5173 is in use, Vite will automatically try the next available port. You can also specify a port:

```bash
npm run dev -- --port 3000
```

### API Connection Issues

- Verify the backend is running
- Check `VITE_API_URL` in `.env` matches your backend URL
- Ensure CORS is configured correctly on the backend
- Check browser console for specific error messages

### Build Errors

- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Delete `.vite` cache directory: `rm -rf .vite`
- Check for outdated dependencies: `npm outdated`

## License

This project is built for demonstration purposes.
