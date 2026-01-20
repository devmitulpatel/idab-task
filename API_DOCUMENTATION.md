# API Documentation

## Base URL
```
http://localhost/api
```

Replace `http://localhost` with your actual domain in production.

---

## Authentication

The API uses Laravel Sanctum for token-based authentication. Most endpoints require authentication.

### Getting an Authentication Token

1. **Register** a new user account
2. **Login** with your credentials to receive a token
3. Include the token in the `Authorization` header for protected endpoints:
   ```
   Authorization: Bearer {your-token}
   ```

---

## Table of Contents

- [Authentication Endpoints](#authentication-endpoints)
- [Employee Endpoints](#employee-endpoints)
- [Shift Endpoints](#shift-endpoints)
- [Rota Endpoints](#rota-endpoints)
- [Settings Endpoints](#settings-endpoints)
- [Shift Limit Endpoints](#shift-limit-endpoints)
- [Hours Limit Endpoints](#hours-limit-endpoints)
- [Error Responses](#error-responses)

---

## Authentication Endpoints

### Register

Create a new user account.

**Endpoint:** `POST /api/register`

**Authentication:** Not required

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | User's full name (max 255 characters) |
| email | string | Yes | User's email address (must be unique, valid email format) |
| password | string | Yes | Password (minimum 8 characters) |
| password_confirmation | string | Yes | Password confirmation (must match password) |

**Response (201 Created):**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "email_verified_at": null,
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  },
  "token": "1|abcdef123456..."
}
```

---

### Login

Authenticate and receive an access token.

**Endpoint:** `POST /api/login`

**Authentication:** Not required

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | Yes | User's email address |
| password | string | Yes | User's password |

**Response (200 OK):**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "email_verified_at": null,
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  },
  "token": "1|abcdef123456..."
}
```

**Error Response (422 Unprocessable Entity):**
```json
{
  "message": "The provided credentials are incorrect.",
  "errors": {
    "email": ["The provided credentials are incorrect."]
  }
}
```

---

### Logout

Revoke the current access token.

**Endpoint:** `POST /api/logout`

**Authentication:** Required

**Request Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "message": "Logged out successfully"
}
```

---

### Get Authenticated User

Get the currently authenticated user's information.

**Endpoint:** `GET /api/user`

**Authentication:** Required

**Request Headers:**
```
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "email_verified_at": null,
  "created_at": "2026-01-20T10:00:00.000000Z",
  "updated_at": "2026-01-20T10:00:00.000000Z"
}
```

---

### Change Password

Update the authenticated user's password.

**Endpoint:** `POST /api/change-password`

**Authentication:** Required

**Request Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "old_password": "oldpassword123",
  "password": "newpassword123",
  "password_confirmation": "newpassword123"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| old_password | string | Yes | Current password |
| password | string | Yes | New password (minimum 8 characters) |
| password_confirmation | string | Yes | New password confirmation (must match password) |

**Response (200 OK):**
```json
{
  "message": "Password changed successfully"
}
```

**Error Response (422 Unprocessable Entity):**
```json
{
  "message": "The provided password does not match your current password.",
  "errors": {
    "old_password": ["The provided password does not match your current password."]
  }
}
```

---

## Employee Endpoints

### List Employees

Get a paginated list of employees.

**Endpoint:** `GET /api/employees`

**Authentication:** Required

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| per_page | integer | No | Number of items per page (default: 10) |
| status | string | No | Filter by status: `Active` or `Inactive` |
| search | string | No | Search by name, email, or role |

**Example Request:**
```
GET /api/employees?per_page=20&status=Active&search=john
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "Manager",
      "status": "Active",
      "status_badge": {
        "label": "Active",
        "color": "green"
      },
      "shift_count": 5,
      "rotas": [],
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    }
  ],
  "links": {
    "first": "http://localhost/api/employees?page=1",
    "last": "http://localhost/api/employees?page=5",
    "prev": null,
    "next": "http://localhost/api/employees?page=2"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 5,
    "path": "http://localhost/api/employees",
    "per_page": 20,
    "to": 20,
    "total": 100
  }
}
```

---

### Get Employee

Get a specific employee by ID.

**Endpoint:** `GET /api/employees/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Employee ID |

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "Manager",
    "status": "Active",
    "status_badge": {
      "label": "Active",
      "color": "green"
    },
    "shift_count": 5,
    "rotas": [
      {
        "id": 1,
        "employee": {
          "id": 1,
          "name": "John Doe",
          "email": "john@example.com"
        },
        "shift": {
          "id": 1,
          "title": "Morning Shift",
          "date": "2026-01-25",
          "start_time": "09:00:00",
          "end_time": "17:00:00"
        },
        "notes": "Regular shift",
        "created_at": "2026-01-20T10:00:00.000000Z",
        "updated_at": "2026-01-20T10:00:00.000000Z"
      }
    ],
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  }
}
```

---

### Create Employee

Create a new employee.

**Endpoint:** `POST /api/employees`

**Authentication:** Required

**Request Body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "role": "Staff",
  "status": "Active"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Employee's full name (max 255 characters) |
| email | string | Yes | Employee's email (must be unique, valid email format, max 255 characters) |
| role | string | Yes | Employee's role (max 255 characters) |
| status | string | Yes | Employee status: `Active` or `Inactive` |

**Response (201 Created):**
```json
{
  "data": {
    "id": 2,
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "Staff",
    "status": "Active",
    "status_badge": {
      "label": "Active",
      "color": "green"
    },
    "shift_count": 0,
    "rotas": [],
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Employee created successfully
```

---

### Update Employee

Update an existing employee.

**Endpoint:** `PUT /api/employees/{id}` or `PATCH /api/employees/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Employee ID |

**Request Body:**
```json
{
  "name": "Jane Smith Updated",
  "email": "jane.updated@example.com",
  "role": "Senior Staff",
  "status": "Active"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | No | Employee's full name (max 255 characters) |
| email | string | No | Employee's email (must be unique if changed, valid email format, max 255 characters) |
| role | string | No | Employee's role (max 255 characters) |
| status | string | No | Employee status: `Active` or `Inactive` |

**Note:** All fields are optional. Only include fields you want to update.

**Response (200 OK):**
```json
{
  "data": {
    "id": 2,
    "name": "Jane Smith Updated",
    "email": "jane.updated@example.com",
    "role": "Senior Staff",
    "status": "Active",
    "status_badge": {
      "label": "Active",
      "color": "green"
    },
    "shift_count": 0,
    "rotas": [],
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T11:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Employee updated successfully
```

---

### Delete Employee

Deactivate an employee (soft delete by setting status to Inactive).

**Endpoint:** `DELETE /api/employees/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Employee ID |

**Response (200 OK):**
```json
{
  "message": "Employee deactivated successfully"
}
```

**Response Headers:**
```
X-Message: Employee deactivated successfully
```

---

## Shift Endpoints

### List Shifts

Get a paginated list of shifts.

**Endpoint:** `GET /api/shifts`

**Authentication:** Required

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| per_page | integer | No | Number of items per page (default: 10, max: 100) |
| date | string | No | Filter by specific date (format: YYYY-MM-DD) |
| status | string | No | Filter by status: `Scheduled`, `Active`, `Completed`, or `Cancelled` |
| start_date | string | No | Filter by date range start (format: YYYY-MM-DD) |
| end_date | string | No | Filter by date range end (format: YYYY-MM-DD) |

**Example Request:**
```
GET /api/shifts?per_page=20&status=Scheduled&start_date=2026-01-01&end_date=2026-01-31
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Morning Shift",
      "date": "2026-01-25",
      "date_formatted": "Jan 25, 2026",
      "start_time": "09:00:00",
      "end_time": "17:00:00",
      "start_time_formatted": "9:00 AM",
      "end_time_formatted": "5:00 PM",
      "status": "Scheduled",
      "status_badge": {
        "label": "Scheduled",
        "color": "blue"
      },
      "assigned_employees": [
        {
          "id": 1,
          "name": "John Doe",
          "email": "john@example.com",
          "role": "Manager",
          "status": "Active"
        }
      ],
      "rotas": [],
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    }
  ],
  "links": {
    "first": "http://localhost/api/shifts?page=1",
    "last": "http://localhost/api/shifts?page=3",
    "prev": null,
    "next": "http://localhost/api/shifts?page=2"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 3,
    "path": "http://localhost/api/shifts",
    "per_page": 20,
    "to": 20,
    "total": 50
  }
}
```

**Note:** `start_time_formatted` and `end_time_formatted` respect the global time format setting (12-hour or 24-hour) and timezone.

---

### Get Shift

Get a specific shift by ID.

**Endpoint:** `GET /api/shifts/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Shift ID |

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "title": "Morning Shift",
    "date": "2026-01-25",
    "date_formatted": "Jan 25, 2026",
    "start_time": "09:00:00",
    "end_time": "17:00:00",
    "start_time_formatted": "9:00 AM",
    "end_time_formatted": "5:00 PM",
    "status": "Scheduled",
    "status_badge": {
      "label": "Scheduled",
      "color": "blue"
    },
    "assigned_employees": [
      {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com",
        "role": "Manager",
        "status": "Active"
      }
    ],
    "rotas": [
      {
        "id": 1,
        "employee": {
          "id": 1,
          "name": "John Doe",
          "email": "john@example.com",
          "role": "Manager",
          "status": "Active"
        },
        "shift": {
          "id": 1,
          "title": "Morning Shift",
          "date": "2026-01-25",
          "start_time": "09:00:00",
          "end_time": "17:00:00"
        },
        "notes": "Regular shift",
        "created_at": "2026-01-20T10:00:00.000000Z",
        "updated_at": "2026-01-20T10:00:00.000000Z"
      }
    ],
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  }
}
```

---

### Create Shift

Create a new shift.

**Endpoint:** `POST /api/shifts`

**Authentication:** Required

**Request Body:**
```json
{
  "title": "Evening Shift",
  "date": "2026-01-26",
  "start_time": "17:00:00",
  "end_time": "01:00:00",
  "status": "Scheduled"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Shift title (max 255 characters) |
| date | string | Yes | Shift date (format: YYYY-MM-DD) |
| start_time | string | Yes | Start time (format: HH:mm:ss, e.g., 09:00:00) |
| end_time | string | Yes | End time (format: HH:mm:ss, must be after start_time, max 24 hours duration) |
| status | string | Yes | Shift status: `Scheduled`, `Active`, `Completed`, or `Cancelled` |

**Important Notes:**
- The system prevents overlapping shifts on the same date
- Shifts can cross midnight (e.g., 22:00 to 06:00)
- Maximum shift duration is 24 hours
- Overlap check is performed against all shift statuses (Scheduled, Completed, Cancelled)

**Response (201 Created):**
```json
{
  "data": {
    "id": 2,
    "title": "Evening Shift",
    "date": "2026-01-26",
    "date_formatted": "Jan 26, 2026",
    "start_time": "17:00:00",
    "end_time": "01:00:00",
    "start_time_formatted": "5:00 PM",
    "end_time_formatted": "1:00 AM",
    "status": "Scheduled",
    "status_badge": {
      "label": "Scheduled",
      "color": "blue"
    },
    "assigned_employees": [],
    "rotas": [],
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Shift created successfully
```

**Error Response (422 Unprocessable Entity) - Overlapping Shift:**
```json
{
  "message": "This shift overlaps with an existing shift on the same date.",
  "errors": {
    "start_time": ["This shift overlaps with an existing shift on the same date."],
    "end_time": ["This shift overlaps with an existing shift on the same date."]
  }
}
```

---

### Update Shift

Update an existing shift.

**Endpoint:** `PUT /api/shifts/{id}` or `PATCH /api/shifts/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Shift ID |

**Request Body:**
```json
{
  "title": "Updated Morning Shift",
  "date": "2026-01-27",
  "start_time": "08:00:00",
  "end_time": "16:00:00",
  "status": "Active"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | No | Shift title (max 255 characters) |
| date | string | No | Shift date (format: YYYY-MM-DD) |
| start_time | string | No | Start time (format: HH:mm:ss) |
| end_time | string | No | End time (format: HH:mm:ss, must be after start_time) |
| status | string | No | Shift status: `Scheduled`, `Active`, `Completed`, or `Cancelled` |

**Note:** All fields are optional. Only include fields you want to update. The system will check for overlaps when updating times or date.

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "title": "Updated Morning Shift",
    "date": "2026-01-27",
    "date_formatted": "Jan 27, 2026",
    "start_time": "08:00:00",
    "end_time": "16:00:00",
    "start_time_formatted": "8:00 AM",
    "end_time_formatted": "4:00 PM",
    "status": "Active",
    "status_badge": {
      "label": "Active",
      "color": "gray"
    },
    "assigned_employees": [],
    "rotas": [],
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T11:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Shift updated successfully
```

**Error Response (422 Unprocessable Entity) - Overlapping Shift:**
```json
{
  "message": "This shift overlaps with an existing shift on the same date.",
  "errors": {
    "start_time": ["This shift overlaps with an existing shift on the same date."],
    "end_time": ["This shift overlaps with an existing shift on the same date."]
  }
}
```

---

### Delete Shift

Delete a shift permanently.

**Endpoint:** `DELETE /api/shifts/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Shift ID |

**Response (200 OK):**
```json
{
  "message": "Shift deleted successfully"
}
```

---

## Rota Endpoints

A rota represents an assignment of an employee to a shift.

### List Rotas

Get a paginated list of rota assignments.

**Endpoint:** `GET /api/rota`

**Authentication:** Required

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| per_page | integer | No | Number of items per page (default: 10) |
| date | string | No | Filter by shift date (format: YYYY-MM-DD) |
| week_start | string | No | Filter by week start date (format: YYYY-MM-DD) |
| employee_id | integer | No | Filter by employee ID |

**Example Request:**
```
GET /api/rota?per_page=20&week_start=2026-01-20&employee_id=1
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "employee": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com",
        "role": "Manager",
        "status": "Active",
        "status_badge": {
          "label": "Active",
          "color": "green"
        },
        "shift_count": 5,
        "rotas": [],
        "created_at": "2026-01-20T10:00:00.000000Z",
        "updated_at": "2026-01-20T10:00:00.000000Z"
      },
      "shift": {
        "id": 1,
        "title": "Morning Shift",
        "date": "2026-01-25",
        "date_formatted": "Jan 25, 2026",
        "start_time": "09:00:00",
        "end_time": "17:00:00",
        "start_time_formatted": "9:00 AM",
        "end_time_formatted": "5:00 PM",
        "status": "Scheduled",
        "status_badge": {
          "label": "Scheduled",
          "color": "blue"
        },
        "assigned_employees": [],
        "rotas": [],
        "created_at": "2026-01-20T10:00:00.000000Z",
        "updated_at": "2026-01-20T10:00:00.000000Z"
      },
      "notes": "Regular shift assignment",
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    }
  ],
  "links": {
    "first": "http://localhost/api/rota?page=1",
    "last": "http://localhost/api/rota?page=2",
    "prev": null,
    "next": "http://localhost/api/rota?page=2"
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 2,
    "path": "http://localhost/api/rota",
    "per_page": 20,
    "to": 20,
    "total": 30
  }
}
```

---

### Get Rota

Get a specific rota assignment by ID.

**Endpoint:** `GET /api/rota/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Rota ID |

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "employee": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "Manager",
      "status": "Active"
    },
    "shift": {
      "id": 1,
      "title": "Morning Shift",
      "date": "2026-01-25",
      "start_time": "09:00:00",
      "end_time": "17:00:00",
      "status": "Scheduled"
    },
    "notes": "Regular shift assignment",
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  }
}
```

---

### Create Rota

Assign an employee to a shift.

**Endpoint:** `POST /api/rota`

**Authentication:** Required

**Request Body:**
```json
{
  "employee_id": 1,
  "shift_id": 2,
  "notes": "Extra shift for this week"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| employee_id | integer | Yes | Employee ID (must exist) |
| shift_id | integer | Yes | Shift ID (must exist) |
| notes | string | No | Optional notes (max 1000 characters) |

**Business Logic Validations:**
The system performs several checks before creating a rota assignment:

1. **Employee Status Check:** Employee must be `Active`
2. **Overlap Check:** Employee cannot have overlapping shifts on the same date
3. **Hours Limit Check:** Validates against total, year, month, week, and day hours limits
4. **Shift Count Limit Check:** Validates against total, year, month, week, and day shift count limits

**Response (201 Created):**
```json
{
  "data": {
    "id": 1,
    "employee": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "Manager",
      "status": "Active"
    },
    "shift": {
      "id": 2,
      "title": "Evening Shift",
      "date": "2026-01-26",
      "start_time": "17:00:00",
      "end_time": "01:00:00",
      "status": "Scheduled"
    },
    "notes": "Extra shift for this week",
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Employee assigned to shift successfully
```

**Error Responses (422 Unprocessable Entity):**

**Inactive Employee:**
```json
{
  "message": "Cannot assign shift to inactive employee"
}
```

**Overlapping Shift:**
```json
{
  "message": "Employee already has an overlapping shift on this date"
}
```

**Hours Limit Exceeded:**
```json
{
  "message": "Assigning this shift would exceed hours limits: Week limit exceeded (40.0 / 40.0 hours), Day limit exceeded (10.0 / 8.0 hours)",
  "hours_limit_check": {
    "passed": false,
    "violations": [
      {
        "type": "week",
        "current": 40.0,
        "limit": 40.0,
        "message": "Week limit exceeded (40.0 / 40.0 hours)"
      },
      {
        "type": "day",
        "current": 10.0,
        "limit": 8.0,
        "message": "Day limit exceeded (10.0 / 8.0 hours)"
      }
    ]
  }
}
```

**Shift Count Limit Exceeded:**
```json
{
  "message": "Assigning this shift would exceed shift count limits: Week limit exceeded (5 / 5 shifts), Day limit exceeded (2 / 1 shifts)",
  "limit_check": {
    "passed": false,
    "violations": [
      {
        "type": "week",
        "current": 5,
        "limit": 5,
        "message": "Week limit exceeded (5 / 5 shifts)"
      },
      {
        "type": "day",
        "current": 2,
        "limit": 1,
        "message": "Day limit exceeded (2 / 1 shifts)"
      }
    ]
  }
}
```

---

### Update Rota

Update an existing rota assignment.

**Endpoint:** `PUT /api/rota/{id}` or `PATCH /api/rota/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Rota ID |

**Request Body:**
```json
{
  "employee_id": 2,
  "shift_id": 3,
  "notes": "Updated notes"
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| employee_id | integer | No | Employee ID (must exist) |
| shift_id | integer | No | Shift ID (must exist) |
| notes | string | No | Optional notes (max 1000 characters) |

**Note:** All fields are optional. If `employee_id` or `shift_id` is changed, all business logic validations are re-run (excluding the current rota from calculations).

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "employee": {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com",
      "role": "Staff",
      "status": "Active"
    },
    "shift": {
      "id": 3,
      "title": "Night Shift",
      "date": "2026-01-27",
      "start_time": "22:00:00",
      "end_time": "06:00:00",
      "status": "Scheduled"
    },
    "notes": "Updated notes",
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T11:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Rota assignment updated successfully
```

**Error Responses:** Same as Create Rota endpoint.

---

### Delete Rota

Remove an employee assignment from a shift.

**Endpoint:** `DELETE /api/rota/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Rota ID |

**Response (200 OK):**
```json
{
  "message": "Rota assignment removed successfully"
}
```

---

## Settings Endpoints

### Get Settings

Get all application settings (public endpoint for time display).

**Endpoint:** `GET /api/settings`

**Authentication:** Not required

**Response (200 OK):**
```json
{
  "data": {
    "time_format": "12",
    "timezone": "America/New_York",
    "timezone_offset": "-05:00",
    "timezone_display": "EST (UTC-05:00)",
    "shift_limit_total_default": 100,
    "shift_limit_year_default": 52,
    "shift_limit_month_default": 4,
    "shift_limit_week_default": 5,
    "shift_limit_day_default": 1,
    "hours_limit_total_default": 2000.0,
    "hours_limit_year_default": 2080.0,
    "hours_limit_month_default": 160.0,
    "hours_limit_week_default": 40.0,
    "hours_limit_day_default": 8.0
  }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| time_format | string | Time format: `12` (12-hour) or `24` (24-hour) |
| timezone | string | IANA timezone identifier (e.g., `America/New_York`) |
| timezone_offset | string | Timezone offset from UTC (e.g., `-05:00`) |
| timezone_display | string | Formatted timezone display string |
| shift_limit_total_default | integer\|null | Default total shift limit |
| shift_limit_year_default | integer\|null | Default yearly shift limit |
| shift_limit_month_default | integer\|null | Default monthly shift limit |
| shift_limit_week_default | integer\|null | Default weekly shift limit |
| shift_limit_day_default | integer\|null | Default daily shift limit |
| hours_limit_total_default | float\|null | Default total hours limit |
| hours_limit_year_default | float\|null | Default yearly hours limit |
| hours_limit_month_default | float\|null | Default monthly hours limit |
| hours_limit_week_default | float\|null | Default weekly hours limit |
| hours_limit_day_default | float\|null | Default daily hours limit |

---

### Update Settings

Update application settings.

**Endpoint:** `PUT /api/settings`

**Authentication:** Required

**Request Body:**
```json
{
  "time_format": "24",
  "timezone": "Europe/London",
  "shift_limit_week_default": 6,
  "hours_limit_week_default": 48.0,
  "shift_limit_total_default": null
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| time_format | string | No | Time format: `12` or `24` |
| timezone | string | No | Valid IANA timezone identifier (e.g., `America/New_York`, `Europe/London`) |
| shift_limit_total_default | integer\|null | No | Default total shift limit (min: 1, or null to unset) |
| shift_limit_year_default | integer\|null | No | Default yearly shift limit (min: 1, or null to unset) |
| shift_limit_month_default | integer\|null | No | Default monthly shift limit (min: 1, or null to unset) |
| shift_limit_week_default | integer\|null | No | Default weekly shift limit (min: 1, or null to unset) |
| shift_limit_day_default | integer\|null | No | Default daily shift limit (min: 1, or null to unset) |
| hours_limit_total_default | float\|null | No | Default total hours limit (min: 0, or null to unset) |
| hours_limit_year_default | float\|null | No | Default yearly hours limit (min: 0, or null to unset) |
| hours_limit_month_default | float\|null | No | Default monthly hours limit (min: 0, or null to unset) |
| hours_limit_week_default | float\|null | No | Default weekly hours limit (min: 0, or null to unset) |
| hours_limit_day_default | float\|null | No | Default daily hours limit (min: 0, or null to unset) |

**Note:** All fields are optional. Include `null` to unset a default limit.

**Response (200 OK):**
```json
{
  "data": {
    "time_format": "24",
    "timezone": "Europe/London",
    "timezone_offset": "+00:00",
    "timezone_display": "GMT (UTC+00:00)",
    "shift_limit_total_default": null,
    "shift_limit_year_default": 52,
    "shift_limit_month_default": 4,
    "shift_limit_week_default": 6,
    "shift_limit_day_default": 1,
    "hours_limit_total_default": 2000.0,
    "hours_limit_year_default": 2080.0,
    "hours_limit_month_default": 160.0,
    "hours_limit_week_default": 48.0,
    "hours_limit_day_default": 8.0
  }
}
```

**Response Headers:**
```
X-Message: Settings updated successfully
```

**Error Response (422 Unprocessable Entity) - Invalid Timezone:**
```json
{
  "message": "Invalid timezone provided.",
  "errors": {
    "timezone": ["The provided timezone is not valid. Please use a valid IANA timezone identifier (e.g., America/New_York, Europe/London)."]
  }
}
```

---

## Shift Limit Endpoints

Shift limits control the maximum number of shifts an employee can work within a given period.

### List Shift Limits

Get all shift limits with optional filtering.

**Endpoint:** `GET /api/shift-limits`

**Authentication:** Required

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| employee_id | integer\|string | No | Filter by employee ID. Use `null` or `"null"` to get global limits only |
| limit_type | string | No | Filter by limit type: `total`, `year`, `month`, `week`, or `day` |
| enabled | boolean | No | Filter by enabled status |

**Example Requests:**
```
GET /api/shift-limits?employee_id=1
GET /api/shift-limits?employee_id=null
GET /api/shift-limits?limit_type=week&enabled=true
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "employee_id": 1,
      "employee": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "limit_type": "week",
      "limit_value": 5,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    },
    {
      "id": 2,
      "employee_id": null,
      "employee": null,
      "limit_type": "day",
      "limit_value": 1,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    }
  ]
}
```

---

### Get Shift Limits for Employee

Get all shift limits for a specific employee.

**Endpoint:** `GET /api/shift-limits/employee/{employee_id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| employee_id | integer | Yes | Employee ID |

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "employee_id": 1,
      "employee": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "limit_type": "week",
      "limit_value": 5,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    },
    {
      "id": 2,
      "employee_id": 1,
      "employee": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "limit_type": "day",
      "limit_value": 2,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    }
  ]
}
```

---

### Get Global Shift Limits

Get all global shift limits (applies to all employees when no employee-specific limit exists).

**Endpoint:** `GET /api/shift-limits/global`

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 3,
      "employee_id": null,
      "employee": null,
      "limit_type": "week",
      "limit_value": 5,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    },
    {
      "id": 4,
      "employee_id": null,
      "employee": null,
      "limit_type": "day",
      "limit_value": 1,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    }
  ]
}
```

---

### Get Shift Limit

Get a specific shift limit by ID.

**Endpoint:** `GET /api/shift-limits/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Shift Limit ID |

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "employee_id": 1,
    "employee": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "limit_type": "week",
    "limit_value": 5,
    "enabled": true,
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  }
}
```

---

### Create/Update Shift Limit

Create a new shift limit or update an existing one (upsert based on `employee_id` and `limit_type`).

**Endpoint:** `POST /api/shift-limits`

**Authentication:** Required

**Request Body:**
```json
{
  "employee_id": 1,
  "limit_type": "week",
  "limit_value": 6,
  "enabled": true
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| employee_id | integer\|null | No | Employee ID (must exist if provided). Use `null` or omit for global limit |
| limit_type | string | Yes | Limit type: `total`, `year`, `month`, `week`, or `day` |
| limit_value | integer | Yes | Limit value (minimum: 1) |
| enabled | boolean | No | Whether the limit is enabled (default: true) |

**Important Notes:**
- If a limit with the same `employee_id` and `limit_type` exists, it will be updated
- If `employee_id` is `null`, it's a global limit that applies to all employees without specific limits
- Employee-specific limits take precedence over global limits

**Response (201 Created):**
```json
{
  "data": {
    "id": 1,
    "employee_id": 1,
    "employee": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "limit_type": "week",
    "limit_value": 6,
    "enabled": true,
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T11:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Shift limit created/updated successfully
```

**Example - Create Global Limit:**
```json
{
  "employee_id": null,
  "limit_type": "day",
  "limit_value": 1,
  "enabled": true
}
```

---

### Update Shift Limit

Update an existing shift limit (note: `employee_id` and `limit_type` cannot be changed).

**Endpoint:** `PUT /api/shift-limits/{id}` or `PATCH /api/shift-limits/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Shift Limit ID |

**Request Body:**
```json
{
  "limit_value": 7,
  "enabled": false
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| limit_value | integer | No | Limit value (minimum: 1) |
| enabled | boolean | No | Whether the limit is enabled |

**Note:** `employee_id` and `limit_type` cannot be changed via update.

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "employee_id": 1,
    "employee": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "limit_type": "week",
    "limit_value": 7,
    "enabled": false,
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T11:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Shift limit updated successfully
```

---

### Delete Shift Limit

Delete a shift limit.

**Endpoint:** `DELETE /api/shift-limits/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Shift Limit ID |

**Response (200 OK):**
```json
{
  "message": "Shift limit deleted successfully"
}
```

---

## Hours Limit Endpoints

Hours limits control the maximum number of hours an employee can work within a given period.

### List Hours Limits

Get all hours limits with optional filtering.

**Endpoint:** `GET /api/hours-limits`

**Authentication:** Required

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| employee_id | integer\|string | No | Filter by employee ID. Use `null` or `"null"` to get global limits only |
| limit_type | string | No | Filter by limit type: `total`, `year`, `month`, `week`, or `day` |
| enabled | boolean | No | Filter by enabled status |

**Example Requests:**
```
GET /api/hours-limits?employee_id=1
GET /api/hours-limits?employee_id=null
GET /api/hours-limits?limit_type=week&enabled=true
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "employee_id": 1,
      "employee": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "limit_type": "week",
      "limit_value": 40.0,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    },
    {
      "id": 2,
      "employee_id": null,
      "employee": null,
      "limit_type": "day",
      "limit_value": 8.0,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    }
  ]
}
```

---

### Get Hours Limits for Employee

Get all hours limits for a specific employee.

**Endpoint:** `GET /api/hours-limits/employee/{employee_id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| employee_id | integer | Yes | Employee ID |

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "employee_id": 1,
      "employee": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "limit_type": "week",
      "limit_value": 40.0,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    },
    {
      "id": 2,
      "employee_id": 1,
      "employee": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "limit_type": "day",
      "limit_value": 10.0,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    }
  ]
}
```

---

### Get Global Hours Limits

Get all global hours limits (applies to all employees when no employee-specific limit exists).

**Endpoint:** `GET /api/hours-limits/global`

**Authentication:** Required

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 3,
      "employee_id": null,
      "employee": null,
      "limit_type": "week",
      "limit_value": 40.0,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    },
    {
      "id": 4,
      "employee_id": null,
      "employee": null,
      "limit_type": "day",
      "limit_value": 8.0,
      "enabled": true,
      "created_at": "2026-01-20T10:00:00.000000Z",
      "updated_at": "2026-01-20T10:00:00.000000Z"
    }
  ]
}
```

---

### Get Hours Limit

Get a specific hours limit by ID.

**Endpoint:** `GET /api/hours-limits/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Hours Limit ID |

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "employee_id": 1,
    "employee": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "limit_type": "week",
    "limit_value": 40.0,
    "enabled": true,
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T10:00:00.000000Z"
  }
}
```

---

### Create/Update Hours Limit

Create a new hours limit or update an existing one (upsert based on `employee_id` and `limit_type`).

**Endpoint:** `POST /api/hours-limits`

**Authentication:** Required

**Request Body:**
```json
{
  "employee_id": 1,
  "limit_type": "week",
  "limit_value": 45.5,
  "enabled": true
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| employee_id | integer\|null | No | Employee ID (must exist if provided). Use `null` or omit for global limit |
| limit_type | string | Yes | Limit type: `total`, `year`, `month`, `week`, or `day` |
| limit_value | float | Yes | Limit value in hours (minimum: 0) |
| enabled | boolean | No | Whether the limit is enabled (default: true) |

**Important Notes:**
- If a limit with the same `employee_id` and `limit_type` exists, it will be updated
- If `employee_id` is `null`, it's a global limit that applies to all employees without specific limits
- Employee-specific limits take precedence over global limits

**Response (201 Created):**
```json
{
  "data": {
    "id": 1,
    "employee_id": 1,
    "employee": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "limit_type": "week",
    "limit_value": 45.5,
    "enabled": true,
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T11:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Hours limit created/updated successfully
```

**Example - Create Global Limit:**
```json
{
  "employee_id": null,
  "limit_type": "day",
  "limit_value": 8.0,
  "enabled": true
}
```

---

### Update Hours Limit

Update an existing hours limit (note: `employee_id` and `limit_type` cannot be changed).

**Endpoint:** `PUT /api/hours-limits/{id}` or `PATCH /api/hours-limits/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Hours Limit ID |

**Request Body:**
```json
{
  "limit_value": 48.0,
  "enabled": false
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| limit_value | float | No | Limit value in hours (minimum: 0) |
| enabled | boolean | No | Whether the limit is enabled |

**Note:** `employee_id` and `limit_type` cannot be changed via update.

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "employee_id": 1,
    "employee": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "limit_type": "week",
    "limit_value": 48.0,
    "enabled": false,
    "created_at": "2026-01-20T10:00:00.000000Z",
    "updated_at": "2026-01-20T11:00:00.000000Z"
  }
}
```

**Response Headers:**
```
X-Message: Hours limit updated successfully
```

---

### Delete Hours Limit

Delete an hours limit.

**Endpoint:** `DELETE /api/hours-limits/{id}`

**Authentication:** Required

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | integer | Yes | Hours Limit ID |

**Response (200 OK):**
```json
{
  "message": "Hours limit deleted successfully"
}
```

---

## Error Responses

### Common HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 422 | Validation Error / Unprocessable Entity |
| 401 | Unauthorized (missing or invalid token) |
| 404 | Not Found |
| 500 | Server Error |

### Error Response Format

**Validation Error (422):**
```json
{
  "message": "The given data was invalid.",
  "errors": {
    "field_name": [
      "Error message 1",
      "Error message 2"
    ]
  }
}
```

**Not Found (404):**
```json
{
  "message": "No query results for model [Model] {id}"
}
```

**Unauthorized (401):**
```json
{
  "message": "Unauthenticated."
}
```

### Authentication Errors

If you receive a `401 Unauthorized` response, check:
1. Your token is included in the `Authorization` header
2. The token format is correct: `Bearer {token}`
3. The token hasn't expired or been revoked
4. You're using the correct base URL

### Rate Limiting

The API may implement rate limiting. If you receive a `429 Too Many Requests` response, wait before making additional requests.

---

## Notes

### Pagination

List endpoints return paginated responses. Use the `per_page` query parameter to control the number of items per page (default: 10, max: 100 for shifts).

### Time Formats

- Time values in the API are always in `HH:mm:ss` format (24-hour)
- Formatted time strings respect the global `time_format` setting (`12` or `24`)
- The `start_time_formatted` and `end_time_formatted` fields in shift responses use the global time format and timezone settings

### Date Formats

- All dates in the API use `YYYY-MM-DD` format
- Date filtering uses ISO 8601 format

### Limit Types

Limit types define the time period for which limits apply:
- `total`: All-time limit
- `year`: Yearly limit (calendar year)
- `month`: Monthly limit (calendar month)
- `week`: Weekly limit (Monday to Sunday)
- `day`: Daily limit (calendar day)

### Global vs Employee-Specific Limits

- **Global Limits** (`employee_id` is `null`): Apply to all employees when no employee-specific limit exists
- **Employee-Specific Limits**: Take precedence over global limits for that specific employee
- The system checks both when validating assignments

### Shift Overlap Detection

The system prevents overlapping shifts on the same date. An overlap occurs when:
- Two shifts have overlapping time ranges on the same date
- This applies to all shift statuses (Scheduled, Active, Completed, Cancelled)

### Hours Calculation

Hours are calculated based on shift start and end times, including shifts that cross midnight. The system accounts for:
- Regular shifts (e.g., 09:00 to 17:00 = 8 hours)
- Overnight shifts (e.g., 22:00 to 06:00 = 8 hours)

---

## Examples

### Complete Workflow Example

1. **Register a new user:**
```bash
POST /api/register
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "securepassword123",
  "password_confirmation": "securepassword123"
}
```

2. **Login to get token:**
```bash
POST /api/login
{
  "email": "admin@example.com",
  "password": "securepassword123"
}
```

3. **Create an employee:**
```bash
POST /api/employees
Authorization: Bearer {token}
{
  "name": "John Doe",
  "email": "john@example.com",
  "role": "Manager",
  "status": "Active"
}
```

4. **Create a shift:**
```bash
POST /api/shifts
Authorization: Bearer {token}
{
  "title": "Morning Shift",
  "date": "2026-01-25",
  "start_time": "09:00:00",
  "end_time": "17:00:00",
  "status": "Scheduled"
}
```

5. **Set hours limit for employee:**
```bash
POST /api/hours-limits
Authorization: Bearer {token}
{
  "employee_id": 1,
  "limit_type": "week",
  "limit_value": 40.0,
  "enabled": true
}
```

6. **Assign employee to shift:**
```bash
POST /api/rota
Authorization: Bearer {token}
{
  "employee_id": 1,
  "shift_id": 1,
  "notes": "Regular assignment"
}
```

---

**Last Updated:** January 2026