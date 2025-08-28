@echo off
echo =====================================
echo    IonSafe Repository Verification
echo =====================================
echo.

echo Checking project files...
echo.

set /a errors=0

REM Check essential files
if exist "README.md" (
    echo ✓ README.md found
) else (
    echo ✗ README.md missing
    set /a errors+=1
)

if exist "LICENSE" (
    echo ✓ LICENSE found
) else (
    echo ✗ LICENSE missing
    set /a errors+=1
)

if exist ".gitignore" (
    echo ✓ .gitignore found
) else (
    echo ✗ .gitignore missing
    set /a errors+=1
)

if exist "requirements.txt" (
    echo ✓ requirements.txt found
) else (
    echo ✗ requirements.txt missing
    set /a errors+=1
)

if exist "manage.py" (
    echo ✓ manage.py found
) else (
    echo ✗ manage.py missing
    set /a errors+=1
)

if exist "PROJECT_DOCUMENTATION.txt" (
    echo ✓ PROJECT_DOCUMENTATION.txt found
) else (
    echo ✗ PROJECT_DOCUMENTATION.txt missing
    set /a errors+=1
)

REM Check directories
if exist "frontend" (
    echo ✓ frontend/ directory found
) else (
    echo ✗ frontend/ directory missing
    set /a errors+=1
)

if exist "quantum" (
    echo ✓ quantum/ directory found
) else (
    echo ✗ quantum/ directory missing
    set /a errors+=1
)

if exist "static" (
    echo ✓ static/ directory found
) else (
    echo ✗ static/ directory missing
    set /a errors+=1
)

if exist "ionsafe" (
    echo ✓ ionsafe/ directory found
) else (
    echo ✗ ionsafe/ directory missing
    set /a errors+=1
)

echo.
echo Checking Git installation...
git --version >nul 2>&1
if errorlevel 1 (
    echo ✗ Git is not installed or not in PATH
    echo   Please install Git from: https://git-scm.com/download/win
    set /a errors+=1
) else (
    echo ✓ Git is installed
)

echo.
echo =====================================
if %errors%==0 (
    echo    🎉 ALL CHECKS PASSED!
    echo =====================================
    echo.
    echo Your IonSafe project is ready for Git repository setup!
    echo.
    echo Next steps:
    echo 1. Create repository on GitHub: https://github.com/new
    echo 2. Repository name: ionsafe
    echo 3. Run: setup_git_repo.bat
    echo.
) else (
    echo    ❌ %errors% ISSUES FOUND
    echo =====================================
    echo.
    echo Please fix the issues above before proceeding.
)

pause