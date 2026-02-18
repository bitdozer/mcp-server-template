@echo off
REM MCP Server Template - Test Setup Script (Windows)
REM Run this once from the project root to install dependencies and verify tests

echo.
echo Setting up MCP Server Template testing infrastructure...
echo.

if not exist package.json (
    echo Error: package.json not found. Run this script from the project root.
    exit /b 1
)

echo Installing dependencies...
call npm install

if errorlevel 1 (
    echo Failed to install dependencies
    exit /b 1
)

echo Building project...
call npm run build

if errorlevel 1 (
    echo Build failed
    exit /b 1
)

echo Running integration tests...
call npm test

if errorlevel 1 (
    echo Tests failed
    exit /b 1
)

echo.
echo Setup complete!
echo.
echo Available test commands:
echo   npm test                 - Build + run all tests
echo   npm run test:integration - Build + run integration tests only
echo   npm run test:watch       - Run tests in watch mode
echo   npm run test:coverage    - Generate coverage report
echo.
echo See tests/README.md for more information.
