# Inquiro — Police Case Management (Local Dev)

This repository contains a minimal police case management demo (frontend React + backend Express + MySQL) used for a DBMS project.

## Features implemented
- Login / Register (client-side demo using localStorage)
- Dashboard (charts using Recharts)
- Case management (add/view/edit/delete) — `CaseOverview` component
- Officers management (list/add/edit/delete)
- Suspects management (list/add/edit/delete)
- Search and filters for cases (status, location, type)
- Responsive layout and a subtle navy/gray color palette

## Quick setup (Windows PowerShell)

### Prerequisites
- Node.js installed
- MySQL server running
- MySQL user with privileges to create databases

### Setup Steps

1. **Database Setup**
   - Make sure MySQL is running
   - The backend will automatically create the database and tables on first run
   - No manual database creation needed!

2. **Backend Setup**
```powershell
cd backend
# Copy .env.example to .env and update with your MySQL credentials
# If .env doesn't exist, the backend will use defaults (localhost, root, no password, database: inquiro)
npm install
node src/server.js
```

   Create a `.env` file in the `backend/` directory with:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=inquiro
JWT_SECRET=your_super_secret_jwt_key_change_this
PORT=4000
```

   **Note:** If you don't create a `.env` file, the backend will use default values:
   - DB_HOST=localhost
   - DB_USER=root
   - DB_PASSWORD=(empty)
   - DB_NAME=inquiro
   - PORT=4000

3. **Frontend Setup**
```powershell
cd frontend
npm install
npm run dev
```

4. **Access the Application**
   - Open your browser at http://localhost:5173
   - Register a new account or login
   - All CRUD operations (Create, Read, Update, Delete) are now fully functional!

## Features

✅ **Fully Functional CRUD Operations**
- Crimes: Add, Edit, Delete, View
- Officers: Add, Edit, Delete, View
- Victims: Add, Edit, Delete, View
- Suspects: Add, Edit, Delete, View
- Cases: Add, Edit, Delete, View with victim/suspect assignments

✅ **Authentication**
- JWT-based authentication
- Register and Login endpoints
- Protected API routes (POST, PUT, DELETE require authentication)
- GET routes are public for viewing data

✅ **Database**
- Automatic database and table creation
- All tables created with proper schema on server startup
- Foreign key relationships handled properly

✅ **CORS**
- Properly configured for frontend-backend communication
- Supports localhost:5173 and localhost:3000

## API Endpoints

- `GET /api/crimes` - Get all crimes
- `POST /api/crimes` - Create crime (requires auth)
- `PUT /api/crimes/:id` - Update crime (requires auth)
- `DELETE /api/crimes/:id` - Delete crime (requires auth)

- `GET /api/officers` - Get all officers
- `POST /api/officers` - Create officer (requires auth)
- `PUT /api/officers/:id` - Update officer (requires auth)
- `DELETE /api/officers/:id` - Delete officer (requires auth)

- `GET /api/victims` - Get all victims
- `POST /api/victims` - Create victim (requires auth)
- `PUT /api/victims/:id` - Update victim (requires auth)
- `DELETE /api/victims/:id` - Delete victim (requires auth)

- `GET /api/suspects` - Get all suspects
- `POST /api/suspects` - Create suspect (requires auth)
- `PUT /api/suspects/:id` - Update suspect (requires auth)
- `DELETE /api/suspects/:id` - Delete suspect (requires auth)

- `GET /api/cases` - Get all cases
- `POST /api/cases` - Create case (requires auth)
- `PUT /api/cases/:id` - Update case (requires auth)
- `DELETE /api/cases/:id` - Delete case (requires auth)

- `GET /api/case-overview` - Get case overview with joined data
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

## Troubleshooting

1. **Database Connection Issues**
   - Check MySQL is running
   - Verify credentials in `.env` file
   - Ensure MySQL user has CREATE DATABASE privileges

2. **Authentication Errors**
   - Make sure you're logged in (register/login first)
   - Check that JWT token is being sent in Authorization header
   - Token is stored in localStorage after login

3. **CORS Errors**
   - Backend CORS is configured for localhost:5173
   - If using different port, update CORS config in `backend/src/server.js`

4. **Table Creation Errors**
   - Check MySQL user has CREATE TABLE privileges
   - Foreign key errors on first run are normal (tables are created without FKs first, then FKs are added)

## Contact
This README was generated during development. If anything fails, check console output and ensure your DB is running and the `.env` values are correct.
