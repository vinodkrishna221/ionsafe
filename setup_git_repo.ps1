# IonSafe Git Repository Setup Script
# PowerShell version for better cross-platform support

Write-Host "====================================" -ForegroundColor Cyan
Write-Host "   IonSafe Git Repository Setup" -ForegroundColor Cyan  
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check Git installation
Write-Host "Step 1: Checking Git installation..." -ForegroundColor Yellow
try {
    $gitVersion = git --version 2>$null
    Write-Host "✓ Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ ERROR: Git is not installed or not in PATH!" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "Then restart your terminal and run this script again." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host ""

# Step 2: Configure Git user
Write-Host "Step 2: Configuring Git user..." -ForegroundColor Yellow
try {
    $userName = git config --global user.name 2>$null
    if ($userName) {
        Write-Host "✓ Git user already configured: $userName" -ForegroundColor Green
    } else {
        git config --global user.name "vinodkrishna221"
        git config --global user.email "vinodkrishna221@users.noreply.github.com"
        Write-Host "✓ Git user configured!" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠ Warning: Could not configure Git user" -ForegroundColor Yellow
}
Write-Host ""

# Step 3: Initialize repository
Write-Host "Step 3: Initializing Git repository..." -ForegroundColor Yellow
if (Test-Path ".git") {
    Write-Host "✓ Git repository already exists" -ForegroundColor Green
} else {
    git init
    Write-Host "✓ Git repository initialized!" -ForegroundColor Green
}
Write-Host ""

# Step 4: Add files
Write-Host "Step 4: Adding files to staging area..." -ForegroundColor Yellow
git add .
Write-Host "✓ All files added to staging area!" -ForegroundColor Green
Write-Host ""

# Step 5: Create commit
Write-Host "Step 5: Creating initial commit..." -ForegroundColor Yellow
$commitMessage = @"
Initial commit: IonSafe Quantum Circuit Simulator

- Complete Django-based quantum circuit simulator
- Superdense coding protocol implementation  
- Custom circuit builder with drag-and-drop interface
- Advanced visualization with SVG animations
- Educational learning system with step-by-step analysis
- Comprehensive documentation and deployment guides
- Support for 7 quantum gates and up to 10 qubits
- Real-time probability analysis and Bloch sphere visualization
"@

git commit -m $commitMessage
Write-Host "✓ Initial commit created!" -ForegroundColor Green
Write-Host ""

# Step 6: Setup main branch
Write-Host "Step 6: Setting up main branch..." -ForegroundColor Yellow
git branch -M main
Write-Host "✓ Main branch configured!" -ForegroundColor Green
Write-Host ""

# Step 7: Add remote
Write-Host "Step 7: Setting up remote repository..." -ForegroundColor Yellow
Write-Host ""
Write-Host "IMPORTANT NOTES:" -ForegroundColor Red
Write-Host "1. Make sure you have created 'ionsafe' repository on GitHub" -ForegroundColor Yellow
Write-Host "2. Ensure GitHub authentication is set up (token or SSH)" -ForegroundColor Yellow
Write-Host ""

try {
    git remote add origin https://github.com/vinodkrishna221/ionsafe.git 2>$null
    Write-Host "✓ Remote origin added!" -ForegroundColor Green
} catch {
    Write-Host "⚠ Remote origin may already exist" -ForegroundColor Yellow
}
Write-Host ""

# Step 8: Push to GitHub
Write-Host "Step 8: Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "NOTE: You may be prompted for GitHub credentials." -ForegroundColor Cyan
Write-Host "If you have 2FA enabled, use a Personal Access Token." -ForegroundColor Cyan
Write-Host ""

try {
    git push -u origin main
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "     SUCCESS! Repository is now live!" -ForegroundColor Green  
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 Your IonSafe repository is available at:" -ForegroundColor Cyan
    Write-Host "https://github.com/vinodkrishna221/ionsafe" -ForegroundColor Blue
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Visit your repository on GitHub" -ForegroundColor White
    Write-Host "2. Add repository description and topics" -ForegroundColor White  
    Write-Host "3. Enable GitHub Pages if desired" -ForegroundColor White
    Write-Host "4. Share with the quantum computing community!" -ForegroundColor White
} catch {
    Write-Host ""
    Write-Host "✗ ERROR: Failed to push to GitHub!" -ForegroundColor Red
    Write-Host ""
    Write-Host "This might be because:" -ForegroundColor Yellow
    Write-Host "1. The repository doesn't exist on GitHub yet" -ForegroundColor White
    Write-Host "2. Authentication failed" -ForegroundColor White
    Write-Host "3. Network connectivity issues" -ForegroundColor White
    Write-Host ""
    Write-Host "Manual steps:" -ForegroundColor Cyan
    Write-Host "1. Create repository at: https://github.com/new" -ForegroundColor White
    Write-Host "2. Repository name: ionsafe" -ForegroundColor White
    Write-Host "3. Then run: git push -u origin main" -ForegroundColor White
}

Write-Host ""
Read-Host "Press Enter to continue"