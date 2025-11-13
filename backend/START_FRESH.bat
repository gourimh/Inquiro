@echo off
echo ========================================
echo   INQUIRO BACKEND - FRESH START
echo ========================================
echo.

echo [1/4] Stopping any running Node processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo [2/4] Clearing Node cache...
if exist node_modules\.cache (
    rmdir /s /q node_modules\.cache
    echo    Cache cleared
) else (
    echo    No cache found
)

echo [3/4] Fixing database...
node fix-database.js
if errorlevel 1 (
    echo    WARNING: Database fix had errors, but continuing...
)

echo [4/4] Starting server...
echo.
echo ========================================
echo   Server starting on port 4000...
echo   Press Ctrl+C to stop
echo ========================================
echo.

node src/server.js

pause

