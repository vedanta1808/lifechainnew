# Install Git - Step by Step

## Option 1: Install Git (Recommended for Command Line)

### Step 1: Download Git
1. Go to: https://git-scm.com/download/win
2. Click "Download for Windows"
3. The download will start automatically

### Step 2: Install Git
1. Run the downloaded installer (Git-2.x.x-64-bit.exe)
2. Click "Next" through the installation wizard
3. **Important settings:**
   - Use default editor (or choose your preferred editor)
   - Select "Git from the command line and also from 3rd-party software"
   - Use OpenSSL library
   - Checkout Windows-style, commit Unix-style line endings
   - Use Windows' default console window
   - Enable file system caching
4. Click "Install"
5. Wait for installation to complete
6. Click "Finish"

### Step 3: Verify Installation
1. **Close and reopen PowerShell** (important!)
2. Run:
```powershell
git --version
```
3. You should see: `git version 2.x.x`

### Step 4: Configure Git (First Time)
```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Step 5: Now You Can Push to GitHub
Follow the commands in `GITHUB_PUSH_GUIDE.md`

---

## Option 2: Use GitHub Desktop (Easier - No Command Line)

### Step 1: Download GitHub Desktop
1. Go to: https://desktop.github.com/
2. Click "Download for Windows"
3. Run the installer

### Step 2: Sign In
1. Open GitHub Desktop
2. Sign in with your GitHub account
3. If you don't have an account, create one at github.com

### Step 3: Add Your Project
1. Click **"File"** → **"Add Local Repository"**
2. Click **"Choose..."**
3. Navigate to: `C:\Users\Saanvi\Downloads\own-your-chain-main (1) (1)\own-your-chain-main`
4. Click **"Add repository"**

### Step 4: Publish to GitHub
1. Click **"Publish repository"** button (top right)
2. Name: `lifechain` (or your preferred name)
3. Description: "Web3-based decentralized credential vault"
4. Choose **Public** or **Private**
5. **Uncheck** "Keep this code private" if you want it public
6. Click **"Publish repository"**

### Step 5: Done! ✅
Your code is now on GitHub!

---

## Option 3: Use VS Code (If You Have VS Code)

### Step 1: Open Project in VS Code
1. Open VS Code
2. File → Open Folder
3. Select your project directory

### Step 2: Use VS Code Git Integration
1. Click **Source Control** icon (left sidebar) or press `Ctrl+Shift+G`
2. Click **"Initialize Repository"** (if not already initialized)
3. Click **"+"** to stage all files
4. Enter commit message: "Initial commit: LifeChain project"
5. Click **"✓ Commit"**
6. Click **"..."** menu → **"Publish to GitHub"**
7. Follow prompts to create repository

---

## Quick Comparison

| Method | Difficulty | Speed | Best For |
|--------|-----------|-------|----------|
| GitHub Desktop | ⭐ Easy | Fast | Beginners |
| VS Code | ⭐⭐ Medium | Fast | VS Code users |
| Command Line | ⭐⭐⭐ Advanced | Medium | Developers |

---

## Recommendation

**For you: Use GitHub Desktop** - It's the easiest and doesn't require command line knowledge!

1. Download: https://desktop.github.com/
2. Install and sign in
3. Add your project folder
4. Click "Publish repository"
5. Done!

---

## Troubleshooting

### Issue: "Git is not recognized" after installation
**Solution:**
1. Close PowerShell completely
2. Reopen PowerShell
3. Try `git --version` again

### Issue: Can't find project folder
**Solution:**
- Copy the full path: `C:\Users\Saanvi\Downloads\own-your-chain-main (1) (1)\own-your-chain-main`
- Paste it in the file browser

### Issue: GitHub Desktop won't open
**Solution:**
- Make sure you have .NET Framework installed
- Try running as Administrator

---

## After Installation

Once Git is installed or you're using GitHub Desktop, you can:
- Push your code to GitHub
- Create branches
- Make commits
- Collaborate with others

**Choose the method that works best for you!** 🚀

