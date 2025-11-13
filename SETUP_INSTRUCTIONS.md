# Complete Setup and Fix Instructions

## Issues Fixed

1. **SQL Syntax Error**: Fixed `Rank` reserved keyword issue by adding backticks
2. **Authorization Error**: Removed all admin-only requirements from DELETE operations
3. **Database Setup**: Automatic database and table creation

## Steps to Fix and Run

### Step 1: Stop the Current Server
If the server is running, stop it (Ctrl+C in the terminal)

### Step 2: Fix the Database
Run this command to fix the Officer table:

```powershell
cd backend
node fix-database.js
```

This will recreate the Officer table with the correct syntax.

### Step 3: Restart the Backend Server
```powershell
cd backend
node src/server.js
```

You should see:
- ✅ Ensured Officer table exists (no errors)
- All routes loaded successfully
- Server running on port 4000

### Step 4: Restart the Frontend
In a new terminal:
```powershell
cd frontend
npm run dev
```

### Step 5: Clear Browser Cache and Re-login
1. Open browser developer tools (F12)
2. Clear localStorage: 
   - Go to Application/Storage tab
   - Clear "Local Storage" for localhost:5173
3. Refresh the page
4. Register a new account or login
5. Try the CRUD operations again

## Verification

After restarting, you should be able to:
- ✅ Add, Edit, Delete Crimes
- ✅ Add, Edit, Delete Officers  
- ✅ Add, Edit, Delete Victims
- ✅ Add, Edit, Delete Suspects
- ✅ Add, Edit, Delete Cases

All operations should work without "Forbidden: insufficient role" errors.

## If Issues Persist

1. **Check server logs** - Make sure no SQL errors appear
2. **Check browser console** - Look for any error messages
3. **Verify authentication** - Make sure you're logged in (token exists in localStorage)
4. **Check database** - Verify tables were created correctly

## Database Structure

The following tables should exist:
- `auth_users` - For authentication
- `crime` - Crimes
- `Officer` - Officers (with `Rank` column properly escaped)
- `victim` - Victims
- `suspect` - Suspects
- `casetable` - Cases
- `casevictim` - Case-Victim mappings
- `casesuspect` - Case-Suspect mappings

