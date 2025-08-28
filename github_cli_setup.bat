@echo off
echo ===============================================
echo     GitHub CLI Repository Setup for IonSafe
echo ===============================================
echo.

REM Set paths
set "GIT_BIN=C:\Program Files\Git\bin"
set "GH_BIN=C:\Program Files\GitHub CLI"

echo Step 1: Checking installations...
if exist "%GIT_BIN%\git.exe" (
    echo ✓ Git is installed
) else (
    echo ✗ Git not found!
    pause
    exit /b 1
)

if exist "%GH_BIN%\gh.exe" (
    echo ✓ GitHub CLI is installed
) else (
    echo ✗ GitHub CLI not found!
    pause
    exit /b 1
)

echo.
echo Step 2: GitHub CLI Authentication...
echo.
echo This will open your web browser for GitHub authentication.
echo Please log in with your GitHub account (vinodkrishna221)
echo and authorize the GitHub CLI application.
echo.
pause

"%GH_BIN%\gh.exe" auth login --web

if errorlevel 1 (
    echo ✗ GitHub authentication failed!
    echo Please try running: "%GH_BIN%\gh.exe" auth login --web
    pause
    exit /b 1
) else (
    echo ✓ GitHub authentication successful!
)

echo.
echo Step 3: Creating GitHub repository...
echo.
echo Repository details:
echo - Name: ionsafe
echo - Description: 🔬 Advanced Quantum Circuit Simulator - Educational platform for quantum computing
echo - Visibility: Public
echo.

"%GH_BIN%\gh.exe" repo create ionsafe --public --description "🔬 Advanced Quantum Circuit Simulator - Educational platform for quantum computing featuring superdense coding protocol simulation, custom circuit builder with drag-and-drop interface, and real-time quantum state visualization. Built with Django and Qiskit." --clone=false

if errorlevel 1 (
    echo ⚠ Repository creation failed or may already exist
    echo Continuing with existing repository...
) else (
    echo ✓ Repository created successfully!
)

echo.
echo Step 4: Setting up remote origin...
"%GIT_BIN%\git.exe" remote remove origin 2>nul
"%GIT_BIN%\git.exe" remote add origin https://github.com/vinodkrishna221/ionsafe.git
echo ✓ Remote origin configured!

echo.
echo Step 5: Pushing to GitHub...
echo This may take a moment as we're uploading all your project files...
echo.

"%GIT_BIN%\git.exe" push -u origin main

if errorlevel 1 (
    echo.
    echo ✗ Push failed! Trying with authentication...
    echo.
    "%GH_BIN%\gh.exe" auth setup-git
    "%GIT_BIN%\git.exe" push -u origin main
    
    if errorlevel 1 (
        echo ✗ Push still failed!
        echo Try running: "%GIT_BIN%\git.exe" push -u origin main --force
        pause
        exit /b 1
    )
)

echo.
echo =========================================
echo      🎉 SUCCESS! Repository is live!
echo =========================================
echo.
echo 🚀 Your IonSafe repository is now available at:
echo    https://github.com/vinodkrishna221/ionsafe
echo.
echo 📋 What's included:
echo    ✓ Complete Django quantum circuit simulator
echo    ✓ Superdense coding protocol implementation
echo    ✓ Custom circuit builder with drag-and-drop
echo    ✓ Advanced visualization and animations
echo    ✓ Comprehensive documentation (1700+ lines)
echo    ✓ Professional README with examples
echo    ✓ MIT License for open source distribution
echo.
echo 🎯 Next steps:
echo    1. Visit your repository on GitHub
echo    2. Add repository topics/tags
echo    3. Enable GitHub Pages (optional)
echo    4. Share with the quantum computing community!
echo.
echo 📱 Quick commands:
echo    View repo:     "%GH_BIN%\gh.exe" repo view --web
echo    Clone elsewhere: git clone https://github.com/vinodkrishna221/ionsafe.git
echo.
pause