# Steps to Fix "Missing script: 'dev'" Error

## Problem
You're getting `npm error Missing script: "dev"` because you're running the command from the wrong directory.

## Solution Steps

### Step 1: Open PowerShell/Terminal
Open PowerShell or your terminal application.

### Step 2: Navigate to the Correct Directory
Run this command to go to the project folder:

```powershell
cd "C:\Users\Saanvi\Downloads\own-your-chain-main (1) (1)\own-your-chain-main"
```

### Step 3: Verify You're in the Right Place
Check that `package.json` exists:

```powershell
Test-Path package.json
```

This should return `True`. If it returns `False`, you're in the wrong directory.

### Step 4: Verify node_modules Exists
Check if dependencies are installed:

```powershell
Test-Path node_modules
```

If this returns `False`, you need to install dependencies (see Step 5).

### Step 5: Install Dependencies (if needed)
If `node_modules` doesn't exist, run:

```powershell
npm install
```

Wait for it to complete (this may take a few minutes).

### Step 6: Start the Development Server
Once you're in the correct directory and dependencies are installed, run:

```powershell
npm run dev
```

### Step 7: Access Your Application
After the server starts, you should see output like:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open your browser and go to `http://localhost:5173/`

## Quick One-Line Fix

If you want to do everything in one command:

```powershell
cd "C:\Users\Saanvi\Downloads\own-your-chain-main (1) (1)\own-your-chain-main" ; if (-not (Test-Path node_modules)) { npm install } ; npm run dev
```

## Common Issues and Solutions

### Issue 1: Still getting "Missing script: 'dev'"
**Solution**: Make sure you're in the directory that contains `package.json`. Check with:
```powershell
Get-Location
ls package.json
```

### Issue 2: "Cannot find module" errors
**Solution**: Dependencies aren't installed. Run:
```powershell
npm install
```

### Issue 3: Port already in use
**Solution**: Another process is using port 5173. Either:
- Stop the other process, or
- Kill the process: `Get-Process -Name node | Stop-Process`

### Issue 4: Permission errors
**Solution**: Run PowerShell as Administrator, or check file permissions.

## Verification Checklist

Before running `npm run dev`, verify:
- ✅ You're in the correct directory (contains `package.json`)
- ✅ `node_modules` folder exists
- ✅ No other dev server is running on port 5173
- ✅ You have internet connection (for first-time setup)

## Still Having Issues?

1. Check your current directory:
   ```powershell
   Get-Location
   ```

2. List available scripts:
   ```powershell
   npm run
   ```

3. Check if package.json has the dev script:
   ```powershell
   Get-Content package.json | Select-String "dev"
   ```

4. Clear npm cache (if needed):
   ```powershell
   npm cache clean --force
   npm install
   ```

