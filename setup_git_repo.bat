@echo off
echo ====================================
echo    IonSafe Git Repository Setup
echo ====================================
echo.

echo Step 1: Checking Git installation...
git --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Git is not installed or not in PATH!
    echo Please install Git from: https://git-scm.com/download/win
    echo Then restart your terminal and run this script again.
    pause
    exit /b 1
)
echo Git is installed successfully!
echo.

echo Step 2: Configuring Git (if not already configured)...
git config --global user.name >nul 2>&1
if errorlevel 1 (
    echo Setting up Git user configuration...
    git config --global user.name "vinodkrishna221"
    git config --global user.email "vinodkrishna221@users.noreply.github.com"
    echo Git user configured!
) else (
    echo Git user already configured.
)
echo.

echo Step 3: Initializing Git repository...
if exist .git (
    echo Git repository already exists.
) else (
    git init
    echo Git repository initialized!
)
echo.

echo Step 4: Adding files to staging area...
git add .
echo All files added to staging area!
echo.

echo Step 5: Creating initial commit...
git commit -m "Initial commit: IonSafe Quantum Circuit Simulator

- Complete Django-based quantum circuit simulator
- Superdense coding protocol implementation
- Custom circuit builder with drag-and-drop interface
- Advanced visualization with SVG animations
- Educational learning system with step-by-step analysis
- Comprehensive documentation and deployment guides
- Support for 7 quantum gates and up to 10 qubits
- Real-time probability analysis and Bloch sphere visualization"
echo Initial commit created!
echo.

echo Step 6: Setting up main branch...
git branch -M main
echo Main branch configured!
echo.

echo Step 7: Setting up remote repository...
echo IMPORTANT: Before proceeding, make sure you have:
echo 1. Created a repository named 'ionsafe' on GitHub
echo 2. Set up your GitHub authentication (token or SSH keys)
echo.
echo Adding remote origin...
git remote add origin https://github.com/vinodkrishna221/ionsafe.git
echo Remote origin added!
echo.

echo Step 8: Pushing to GitHub...
echo NOTE: You may be prompted to enter your GitHub credentials.
echo If you have 2FA enabled, use a Personal Access Token instead of password.
echo.
git push -u origin main

if errorlevel 1 (
    echo.
    echo ERROR: Failed to push to GitHub!
    echo This might be because:
    echo 1. The repository doesn't exist on GitHub yet
    echo 2. Authentication failed
    echo 3. Network connectivity issues
    echo.
    echo Please create the repository on GitHub first:
    echo https://github.com/new
    echo Repository name: ionsafe
    echo Then run: git push -u origin main
) else (
    echo.
    echo ========================================
    echo     SUCCESS! Repository is now live!
    echo ========================================
    echo.
    echo Your IonSafe repository is available at:
    echo https://github.com/vinodkrishna221/ionsafe
    echo.
    echo Next steps:
    echo 1. Visit your repository on GitHub
    echo 2. Add repository description and topics
    echo 3. Enable GitHub Pages if desired
    echo 4. Share with the quantum computing community!
)

echo.
pause