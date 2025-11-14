# How to Push LifeChain to GitHub

## Step-by-Step Guide

### Prerequisites

1. **Install Git** (if not installed):
   - Download from: https://git-scm.com/download/win
   - Install with default settings
   - Restart terminal after installation

2. **Create GitHub Account** (if you don't have one):
   - Go to: https://github.com
   - Sign up for free account

---

## Method 1: Using Command Line (Recommended)

### Step 1: Initialize Git Repository

Open PowerShell in your project directory and run:

```powershell
# Navigate to project directory
cd "C:\Users\Saanvi\Downloads\own-your-chain-main (1) (1)\own-your-chain-main"

# Initialize git repository
git init
```

### Step 2: Configure Git (First Time Only)

```powershell
# Set your name
git config --global user.name "Your Name"

# Set your email
git config --global user.email "your.email@example.com"
```

### Step 3: Check .gitignore

Make sure `.gitignore` exists and includes:
- `node_modules/`
- `dist/`
- `.env` (for environment variables)
- Build files

### Step 4: Add Files to Git

```powershell
# Add all files
git add .

# Check what will be committed
git status
```

### Step 5: Create Initial Commit

```powershell
# Commit all files
git commit -m "Initial commit: LifeChain - Web3 decentralized credential vault"
```

### Step 6: Create GitHub Repository

1. Go to https://github.com
2. Click the **"+"** icon → **"New repository"**
3. Repository name: `lifechain` (or your preferred name)
4. Description: "Web3-based decentralized credential vault with IPFS, QR codes, and blockchain verification"
5. Choose **Public** or **Private**
6. **DO NOT** initialize with README, .gitignore, or license (we already have files)
7. Click **"Create repository"**

### Step 7: Connect to GitHub

```powershell
# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/lifechain.git

# Verify remote
git remote -v
```

### Step 8: Push to GitHub

```powershell
# Push to GitHub (first time)
git branch -M main
git push -u origin main
```

You'll be prompted for GitHub credentials:
- Username: Your GitHub username
- Password: Use a **Personal Access Token** (not your password)

**To create Personal Access Token:**
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token
3. Select scopes: `repo` (full control)
4. Copy the token and use it as password

---

## Method 2: Using GitHub Desktop (Easier)

### Step 1: Install GitHub Desktop

Download from: https://desktop.github.com/

### Step 2: Sign In

1. Open GitHub Desktop
2. Sign in with your GitHub account
3. Authorize the application

### Step 3: Add Repository

1. Click **"File"** → **"Add Local Repository"**
2. Browse to your project folder:
   `C:\Users\Saanvi\Downloads\own-your-chain-main (1) (1)\own-your-chain-main`
3. Click **"Add repository"**

### Step 4: Commit Changes

1. Review changes in GitHub Desktop
2. Write commit message: "Initial commit: LifeChain - Web3 decentralized credential vault"
3. Click **"Commit to main"**

### Step 5: Publish to GitHub

1. Click **"Publish repository"** button
2. Name: `lifechain`
3. Description: "Web3-based decentralized credential vault"
4. Choose **Public** or **Private**
5. Click **"Publish repository"**

---

## Method 3: Using VS Code (If you use VS Code)

### Step 1: Open in VS Code

1. Open VS Code
2. File → Open Folder
3. Select your project directory

### Step 2: Initialize Git

1. Open Terminal in VS Code (Ctrl + `)
2. Run: `git init`
3. Run: `git add .`
4. Run: `git commit -m "Initial commit"`

### Step 3: Push to GitHub

1. Click Source Control icon (left sidebar)
2. Click "..." menu → "Publish to GitHub"
3. Follow prompts to create repository
4. Select Public/Private
5. Click "Publish"

---

## Important: What NOT to Push

Make sure these are in `.gitignore`:

```
node_modules/
dist/
.env
.env.local
*.log
.DS_Store
```

### Update .gitignore

If needed, add to `.gitignore`:

```gitignore
# Environment variables
.env
.env.local
.env.production

# Dependencies
node_modules/
package-lock.json

# Build outputs
dist/
build/

# Logs
*.log
npm-debug.log*

# OS files
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/

# Face-api.js models (large files)
public/models/*.shard*
public/models/*.json
!public/models/README.txt
```

---

## After Pushing: Next Steps

### 1. Add README.md

Create a comprehensive README:

```markdown
# LifeChain

Web3-based decentralized credential vault with IPFS, QR codes, and blockchain verification.

## Features

- Multi-authentication (Password, Biometric, Face Recognition)
- Wallet integration (MetaMask)
- Document upload to IPFS
- QR code generation
- Document verification
- Automatic reminders
- Role-based access control

## Setup

\`\`\`bash
npm install
npm run dev
\`\`\`

## Tech Stack

- React + TypeScript
- Tailwind CSS
- ethers.js
- IPFS (Pinata/web3.storage)
- face-api.js
- qrcode.react
```

### 2. Add License

Choose a license (MIT, Apache 2.0, etc.) and add LICENSE file.

### 3. Add GitHub Actions (Optional)

For CI/CD, create `.github/workflows/ci.yml`

---

## Troubleshooting

### Issue: "git is not recognized"
**Solution:** Install Git from https://git-scm.com/download/win

### Issue: "Authentication failed"
**Solution:** Use Personal Access Token instead of password

### Issue: "Repository already exists"
**Solution:** 
```powershell
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/lifechain.git
```

### Issue: "Large files"
**Solution:** 
- Don't commit `node_modules/`
- Don't commit face-api.js model files (they're large)
- Use `.gitignore`

### Issue: "Merge conflicts"
**Solution:**
```powershell
git pull origin main --rebase
# Resolve conflicts, then:
git push origin main
```

---

## Quick Commands Reference

```powershell
# Check status
git status

# Add files
git add .

# Commit
git commit -m "Your message"

# Push
git push origin main

# Pull latest
git pull origin main

# View remote
git remote -v

# View commits
git log
```

---

## Security Notes

⚠️ **IMPORTANT:**
- **DO NOT** commit `.env` files (contains API keys)
- **DO NOT** commit `node_modules/` (too large)
- **DO NOT** commit face-api.js model files (large files)
- Use `.gitignore` to exclude sensitive files

---

## Ready to Push!

Follow the steps above to push your LifeChain project to GitHub. Choose the method that works best for you!

