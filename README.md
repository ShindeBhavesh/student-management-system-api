# StudentManagementSystemApi

A production-style **Student Management System** built with **ASP.NET Core Web API**, **Entity Framework Core**, **SQL Server**, and **JWT authentication**, plus a lightweight **React + Vite + Tailwind** admin UI.

The backend follows a layered architecture with Controllers, Services, Repositories, DTOs, and Middleware. The React UI is a simple admin panel for authenticating and managing students through the API.

---

## Features

### Backend (ASP.NET Core Web API)

- **Full Student CRUD**
  - `GET /api/students` – list all students
  - `GET /api/students/{id}` – get a single student
  - `POST /api/students` – create a new student
  - `PUT /api/students/{id}` – update an existing student
  - `DELETE /api/students/{id}` – delete a student
- **JWT Authentication**
  - `POST /api/auth/login` issues a JWT
  - Student endpoints are protected using `[Authorize]`
- **Layered Architecture**
  - Controllers → Services → Repositories → EF Core / SQL Server
  - DTOs for requests/responses (entities are not exposed directly)
- **Global Exception Handling**
  - Custom middleware catches unhandled exceptions
  - Returns consistent JSON error format
- **Validation**
  - Data annotations on DTOs & entities
  - Central validation ranges/constants
  - Custom ModelState handler to return consistent error responses
- **Logging** (built-in ASP.NET Core logging)
  - Logs for authentication and student CRUD operations
  - Centralized log event IDs
- **Swagger/OpenAPI**
  - Auto-generated docs
  - JWT Bearer auth support in Swagger UI
- **Docker Support**
  - `StudentManagementSystemApi/Dockerfile` for the API
  - Root `docker-compose.yml` for API + SQL Server

### Frontend (React + Vite + Tailwind)

- Login form that authenticates against `POST /api/auth/login`
- Stores JWT and uses it to call protected student endpoints
- Students dashboard:
  - View list of students
  - Add new student
  - Edit existing student
  - Delete student
- Uses `VITE_API_BASE_URL` to target the backend

---

## Project Structure

```text
.
├── StudentManagementSystemApi/           # ASP.NET Core Web API backend
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   └── StudentsController.cs
│   ├── Data/
│   │   └── ApplicationDbContext.cs
│   ├── DTOs/
│   │   ├── Auth/
│   │   ├── Common/
│   │   └── Students/
│   ├── Helpers/
│   ├── Logging/
│   ├── Mappings/
│   ├── Middleware/
│   ├── Models/
│   ├── Repositories/
│   ├── Services/
│   ├── Validation/
│   ├── appsettings*.json
│   ├── Dockerfile
│   └── Program.cs
├── src/                                  # React + Vite + Tailwind admin UI
│   ├── api/
│   ├── components/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── docker-compose.yml                    # API + SQL Server
├── package.json                          # Frontend tooling
└── README.md
```

---

## Tech Stack

### Backend
- ASP.NET Core 8 Web API
- C#
- Entity Framework Core (SQL Server)
- JWT Authentication (`Microsoft.AspNetCore.Authentication.JwtBearer`)
- Swagger / Swashbuckle
- Middleware for global exception handling
- Built-in logging (with central event IDs)

### Frontend
- React + TypeScript
- Vite
- Tailwind CSS

---

## Getting Started – Backend (API)

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/)
- SQL Server (local instance or Docker)
- (Optional) `dotnet-ef` tool for migrations:

```bash
dotnet tool install --global dotnet-ef
```

### 1. Configure the database

By default, the connection string is in `StudentManagementSystemApi/appsettings.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Database=StudentManagementDb;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

Update it if needed for your environment (server name, auth mode, etc.).

### 2. Apply EF Core migrations

From the backend project folder:

```bash
cd StudentManagementSystemApi

# Restore packages
dotnet restore

# Add the initial migration (once)
dotnet ef migrations add InitialCreate

# Apply migrations to the SQL Server database
dotnet ef database update
```

This will create the `Students` table with the required schema.

### 3. Run the API

From `StudentManagementSystemApi`:

```bash
dotnet run
```

By default, Kestrel will listen on HTTPS (e.g., `https://localhost:5001`). Check the console output for the exact URLs.

---

## JWT Authentication

### Configuration

In `StudentManagementSystemApi/appsettings.json`:

```json
"JwtSettings": {
  "Key": "CHANGE_THIS_DEVELOPMENT_KEY_TO_A_LONG_RANDOM_SECRET_VALUE",
  "Issuer": "StudentManagementSystemApi",
  "Audience": "StudentManagementSystemApiClient",
  "ExpiryMinutes": 60,
  "ValidUsername": "admin",
  "ValidPassword": "Admin@123"
}
```

- **Key** – long, random secret used to sign JWTs.
- **Issuer** / **Audience** – used for token validation.
- **ExpiryMinutes** – token lifetime.
- **ValidUsername** / **ValidPassword** – simple development credentials (for demo). Change these for real environments and avoid committing real secrets.

### Login Endpoint

`POST /api/auth/login`

**Request body**:

```json
{
  "username": "admin",
  "password": "Admin@123"
}
```

**Successful response** (`200 OK`):

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "{JWT_TOKEN}",
    "expiresAt": "2024-01-01T12:00:00Z"
  }
}
```

Use the `token` value as a **Bearer** token:

```http
Authorization: Bearer {JWT_TOKEN}
```

All `/api/students` endpoints require a valid JWT.

---

## Student CRUD Endpoints

All responses follow a consistent structure:

```json
{
  "success": true,
  "message": "Student created successfully",
  "data": { }
}
```

or on error:

```json
{
  "success": false,
  "message": "An unexpected error occurred",
  "errors": ["Optional list of validation or domain errors"]
}
```

### 1. Get all students

`GET /api/students`

- **Auth**: Required (Bearer token)
- **Responses**:
  - `200 OK` – returns an array (possibly empty)

### 2. Get student by id

`GET /api/students/{id}`

- **Auth**: Required
- **Responses**:
  - `200 OK` – student found
  - `404 Not Found` – if the student does not exist

### 3. Create student

`POST /api/students`

**Request body**:

```json
{
  "name": "Jane Doe",
  "email": "jane.doe@example.com",
  "age": 22,
  "course": "Computer Science"
}
```

- **Auth**: Required
- **Responses**:
  - `201 Created` with the created student DTO
  - `400 Bad Request` on validation failure or duplicate email

### 4. Update student

`PUT /api/students/{id}`

- Same body as create.
- **Auth**: Required
- **Responses**:
  - `200 OK` with updated student DTO
  - `400 Bad Request` on validation failure or duplicate email
  - `404 Not Found` if the student does not exist

### 5. Delete student

`DELETE /api/students/{id}`

- **Auth**: Required
- **Responses**:
  - `200 OK` on success
  - `404 Not Found` if the student does not exist

---

## Global Exception Handling & Validation

- **ExceptionHandlingMiddleware** catches all unhandled exceptions and returns a safe JSON payload without exposing stack traces.
- Domain/validation errors use a custom `AppException` that carries an HTTP status code.
- Model validation (data annotations) is enforced on DTOs (e.g., `Name`, `Email`, `Age`, `Course`).
- Invalid model states are turned into structured `400 Bad Request` responses with an `errors` array.

Example error response:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    "Name is required.",
    "Email address is not valid."
  ]
}
```

---

## Swagger / OpenAPI

When running in `Development`:

- Swagger UI: `https://localhost:5001/swagger` (port may vary)
- All endpoints are documented with request/response models.
- JWT Bearer auth is configured:
  - Click **Authorize** in Swagger UI
  - Enter `Bearer {JWT_TOKEN}`
  - Call protected endpoints directly from Swagger

---

## Running with Docker

You can run the API and SQL Server together using Docker Compose.

From the repository root:

```bash
docker-compose up --build
```

- API: exposed on `http://localhost:5000`
- SQL Server: exposed on `localhost:1433` with `sa` password `Your_strong_Password123`

Environment variables override the connection string and JWT settings inside the containers. Adjust them as needed before running in any shared or production environment.

---

## Frontend – React Admin UI

The React app is a lightweight admin panel that talks to the ASP.NET Core API.

### Prerequisites

- Node.js (LTS recommended)
- npm or pnpm or yarn

### Setup & Run

From the repository root:

```bash
# Install frontend dependencies
npm install

# Optionally configure the API base URL (defaults to https://localhost:5001)
# Create .env.local and set:
# VITE_API_BASE_URL=https://localhost:5001

# Run the dev server
npm run dev
```

Vite will start on something like `http://localhost:5173`.

### Using the UI

1. **Start the backend API** (via `dotnet run` or Docker).
2. Open the Vite dev URL (e.g., `http://localhost:5173`).
3. Log in with the development credentials (matching `JwtSettings`):
   - Username: `admin`
   - Password: `Admin@123`
4. Use the **Students** panel to:
   - View all students
   - Add a new student
   - Edit a student
   - Delete a student

All actions go through the JWT-secured ASP.NET Core API.

---

## Code Quality & Architecture Notes

- **Separation of concerns**
  - Controllers are thin and delegate all business logic to the Service layer.
  - Services coordinate validation, domain rules, and repository calls.
  - Repositories encapsulate EF Core and SQL Server operations.
- **DTOs vs Entities**
  - Entities (`Models/`) are not returned directly from controllers.
  - DTOs (`DTOs/`) define the API surface.
- **Validation**
  - Data annotations on DTOs and entities ensure required fields and reasonable ranges.
  - Centralized constants in `Validation/StudentValidationConstants.cs` avoid magic numbers.
- **Logging**
  - Built-in logging is used throughout services and middleware.
  - `Logging/LogEventIds.cs` defines event IDs for CRUD and auth operations.
- **Extensibility**
  - Add new modules by following the same folder pattern: `Controllers`, `Services`, `Repositories`, `DTOs`, `Models`.
  - Replace the simple username/password auth with ASP.NET Core Identity if desired.

---
