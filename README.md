# Rota (Shift) Management System

A full-stack rota management system built with Laravel (backend API) and React (frontend). This system allows admins and managers to create, manage, and assign work shifts to employees.

## Live Demo

- **Frontend**: [https://idab-task.vercel.app](https://idab-task.vercel.app)
- **GitHub Repository**: [https://github.com/devmitulpatel/idab-task](https://github.com/devmitulpatel/idab-task)

## Features

### Core Functionality

- **Employee Management**: 
  - Create, update, view, and deactivate employees
  - Search employees by name, email, or role
  - Filter employees by status (Active/Inactive)
  - View shift assignment count per employee

- **Shift Management**: 
  - Create, update, view, and delete shifts
  - Filter shifts by date, date range, or status
  - Shift status tracking (Scheduled → Active → Completed)
  - Automatic status updates based on current time
  - Support for shifts that cross midnight

- **Rota Assignment**: 
  - Assign employees to shifts with comprehensive business logic validation
  - Update and remove assignments
  - Filter rota by date, week, or employee
  - Calendar and list views for rota management
  - Add notes to assignments

### Business Logic & Validation

- **Overlap Prevention**: 
  - Prevents assigning overlapping shifts to the same employee
  - Checks for time conflicts on the same date
  - Handles midnight crossover scenarios

- **Employee Status Validation**: 
  - Only active employees can be assigned to shifts
  - Inactive employees cannot receive new assignments

- **Shift Validation**: 
  - Shift end time must be later than start time
  - Prevents creating overlapping shifts on the same date
  - Validates shift date and time formats

- **Shift Count Limits** (configurable per employee or globally):
  - **Total**: Maximum total shifts ever assigned
  - **Annual**: Maximum shifts per year
  - **Monthly**: Maximum shifts per month
  - **Weekly**: Maximum shifts per week (Monday-Sunday)
  - **Daily**: Maximum shifts per day
  - Employee-specific limits override global defaults
  - Limits can be enabled/disabled per type

- **Hours Limits** (configurable per employee or globally):
  - **Total**: Maximum total hours ever assigned
  - **Annual**: Maximum hours per year
  - **Monthly**: Maximum hours per month
  - **Weekly**: Maximum hours per week (Monday-Sunday)
  - **Daily**: Maximum hours per day
  - Supports decimal hours (e.g., 8.5 hours)
  - Employee-specific limits override global defaults
  - Limits can be enabled/disabled per type

### Advanced Features

- **Shift Limits Management**: 
  - Create and manage per-employee shift limits
  - Set global default shift limits
  - View limits for specific employees
  - Enable/disable individual limit types

- **Hours Limits Management**: 
  - Create and manage per-employee hours limits
  - Set global default hours limits
  - View limits for specific employees
  - Enable/disable individual limit types

- **Settings Management**: 
  - Configure time format (12-hour or 24-hour)
  - Set timezone (IANA timezone identifiers)
  - Configure default shift count limits (global)
  - Configure default hours limits (global)
  - Settings apply system-wide for time display

- **Automatic Shift Status Updates**: 
  - Scheduled task updates shift statuses automatically
  - Shifts transition from Scheduled → Active → Completed based on current time
  - Handles shifts that cross midnight

- **Auto-Assignment**: 
  - Automatically assign employees to unassigned shifts
  - Respects all business logic rules (overlaps, limits)
  - Configurable hours-before-assignment threshold
  - Runs as part of scheduled tasks

- **User Profile Management**: 
  - Change password functionality
  - User authentication with Laravel Sanctum

- **Dashboard & Views**: 
  - Rota calendar view with date/week navigation
  - Employee list with shift counts
  - Shift list with status badges
  - Responsive design with Tailwind CSS

## Tech Stack

- **Backend**: Laravel 12 with SQLite database
- **Frontend**: React 19 with Vite
- **Authentication**: Laravel Sanctum
- **Styling**: Tailwind CSS
- **Testing**: PHPUnit (backend), Vitest (frontend)

## Prerequisites

- PHP 8.2 or higher
- Composer
- Node.js 18+ and npm
- SQLite (included, no setup required)

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
composer install
```

3. Create environment file (if not exists):
```bash
cp .env.example .env
```

4. Generate application key:
```bash
php artisan key:generate
```

5. Create SQLite database:
```bash
touch database/database.sqlite
```

6. Run migrations:
```bash
php artisan migrate
```

7. Seed sample data:
```bash
php artisan rota:seed-sample
```

Or use the npm script:
```bash
npm run setup
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
echo "VITE_API_URL=http://localhost:8000/api" > .env
```

### Running the Application

#### Using npm scripts (recommended)

From the root directory:

```bash
# Install all dependencies
npm run setup

# Run both backend and frontend
npm run dev

# Or run separately:
npm run dev:backend   # Starts Laravel server on port 8000
npm run dev:frontend  # Starts Vite dev server on port 5173
```

#### Manual setup

**Backend:**
```bash
cd backend
php artisan serve
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/register` - Register a new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user (requires auth)
- `GET /api/user` - Get authenticated user (requires auth)
- `POST /api/change-password` - Change user password (requires auth)

### Employees

- `GET /api/employees` - List all employees (supports `search`, `status`, `per_page` query params)
- `POST /api/employees` - Create employee (requires auth)
- `GET /api/employees/{id}` - Get employee details with shift assignments (requires auth)
- `PUT /api/employees/{id}` - Update employee (requires auth)
- `DELETE /api/employees/{id}` - Deactivate employee (requires auth)

### Shifts

- `GET /api/shifts` - List all shifts (supports `date`, `start_date`, `end_date`, `status`, `per_page` query params)
- `POST /api/shifts` - Create shift (requires auth)
- `GET /api/shifts/{id}` - Get shift details with assignments (requires auth)
- `PUT /api/shifts/{id}` - Update shift (requires auth)
- `DELETE /api/shifts/{id}` - Delete shift (requires auth)

### Rota

- `GET /api/rota` - List rota entries (supports `date`, `week_start`, `employee_id`, `per_page` query params)
- `POST /api/rota` - Assign employee to shift with validation (requires auth)
- `PUT /api/rota/{id}` - Update assignment (requires auth)
- `DELETE /api/rota/{id}` - Remove assignment (requires auth)

### Shift Limits

- `GET /api/shift-limits` - List all shift limits (supports `employee_id`, `limit_type`, `enabled` query params)
- `GET /api/shift-limits/employee/{employee_id}` - Get limits for specific employee (requires auth)
- `GET /api/shift-limits/global` - Get global default limits (requires auth)
- `POST /api/shift-limits` - Create or update shift limit (requires auth)
  - Supports `total`, `year`, `month`, `week`, `day` limit types
  - Use `employee_id: null` for global limits
- `GET /api/shift-limits/{id}` - Get specific shift limit (requires auth)
- `PUT /api/shift-limits/{id}` - Update shift limit value/enabled status (requires auth)
- `DELETE /api/shift-limits/{id}` - Delete shift limit (requires auth)

### Hours Limits

- `GET /api/hours-limits` - List all hours limits (supports `employee_id`, `limit_type`, `enabled` query params)
- `GET /api/hours-limits/employee/{employee_id}` - Get limits for specific employee (requires auth)
- `GET /api/hours-limits/global` - Get global default limits (requires auth)
- `POST /api/hours-limits` - Create or update hours limit (requires auth)
  - Supports `total`, `year`, `month`, `week`, `day` limit types
  - Supports decimal values (e.g., 8.5 hours)
  - Use `employee_id: null` for global limits
- `GET /api/hours-limits/{id}` - Get specific hours limit (requires auth)
- `PUT /api/hours-limits/{id}` - Update hours limit value/enabled status (requires auth)
- `DELETE /api/hours-limits/{id}` - Delete hours limit (requires auth)

### Settings

- `GET /api/settings` - Get all settings (public, for time display)
- `PUT /api/settings` - Update settings (requires auth)
  - Supports `time_format` (12 or 24), `timezone`, and default limit values

## Sample Data Management

### Seed Sample Data

```bash
php artisan rota:seed-sample
```

Or with npm:
```bash
cd backend && npm run seed:sample
```

Options:
- `--fresh`: Clear existing sample data before seeding
  ```bash
  php artisan rota:seed-sample --fresh
  npm run seed:sample:fresh
  ```

### Remove Sample Data

```bash
php artisan rota:clear-sample
```

Or with npm:
```bash
cd backend && npm run clear:sample
```

Options:
- `--all`: Remove all data (including non-sample data)
- `--force`: Skip confirmation prompt

## Scheduled Tasks

The system includes a scheduled task that automatically updates shift statuses and assigns employees to shifts.

### Manual Execution

Run the command manually:
```bash
php artisan shifts:update-statuses
```

With auto-assignment:
```bash
php artisan shifts:update-statuses --assign
```

### Setting Up Cron Job

To enable automatic execution, add the following entry to your server's crontab:

```bash
* * * * * cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1
```

Replace `/path/to/backend` with the actual path to your backend directory.

**To set up the cron job:**

1. Open the crontab editor:
```bash
crontab -e
```

2. Add the Laravel scheduler entry (runs every minute):
```
* * * * * cd /Users/mitul/code/idab-task/backend && php artisan schedule:run >> /dev/null 2>&1
```

3. Save and exit.

**Scheduled Tasks:**
- `shifts:update-statuses --assign` - Runs every hour to:
  - Update shift statuses based on current time (Scheduled → Active → Completed)
  - Auto-assign employees to unassigned shifts that are starting soon or active
  - Respects all business rules (overlaps, limits) during auto-assignment

**Command Options:**
- `--assign`: Enable auto-assignment of employees to shifts
- `--hours-before-assign=1`: Hours before shift starts to trigger auto-assignment (default: 1 hour)

You can view all scheduled tasks with:
```bash
php artisan schedule:list
```

## Testing

### Backend Tests

```bash
cd backend
php artisan test
```

Or use npm:
```bash
npm run test
```

### Frontend Tests

```bash
cd frontend
npm run test
```

## Database Migration to PostgreSQL

The code is database-agnostic. To migrate to PostgreSQL:

1. Update `.env` file:
```
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=rota_management
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

2. Run migrations:
```bash
php artisan migrate:fresh --seed
```

No code changes are needed!

## Default Login Credentials

After seeding sample data, use:

- **Email**: `admin@example.com`
- **Password**: `password`

## Project Structure

```
idab-task/
├── backend/              # Laravel backend API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   ├── Requests/        # Form validation requests
│   │   │   └── Resources/       # API resources
│   │   ├── Models/              # Eloquent models
│   │   ├── Services/            # Business logic services
│   │   │   ├── ShiftOverlapService
│   │   │   ├── WeeklyHoursService
│   │   │   ├── ShiftLimitService
│   │   │   └── HoursLimitService
│   │   ├── Console/Commands/    # Artisan commands
│   │   │   └── UpdateShiftStatuses
│   │   └── DTOs/                # Data transfer objects
│   ├── database/
│   │   ├── migrations/          # Database migrations
│   │   ├── seeders/             # Database seeders
│   │   └── factories/           # Model factories
│   ├── routes/
│   │   └── api.php              # API routes
│   └── tests/                   # PHPUnit tests
│
└── frontend/            # React frontend
    ├── src/
    │   ├── components/
    │   │   ├── auth/            # Authentication components
    │   │   ├── employees/       # Employee management
    │   │   ├── shifts/          # Shift management
    │   │   ├── rota/            # Rota assignment views
    │   │   ├── settings/        # Settings page
    │   │   ├── profile/         # User profile
    │   │   └── shared/          # Shared components
    │   ├── services/            # API service layer
    │   ├── contexts/            # React contexts (Auth, Settings)
    │   └── utils/               # Utility functions
    └── public/
```

## License

This project is built for demonstration purposes.
