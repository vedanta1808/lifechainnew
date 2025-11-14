# LifeChain Testing Guide

## 🚀 Quick Start - If App is Running

If your development server is already running, you should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

Open your browser and go to: **http://localhost:5173/**

---

## 📋 Step-by-Step Testing Guide

### 1. Test Biometric Fallback Feature

#### Path: `/login` → Face Recognition Tab

**Steps:**
1. Navigate to Login page
2. Click on **"Face"** tab
3. Click **"Start Camera"** (allow camera permissions)
4. Try to authenticate with face recognition
5. **If it fails** → Biometric fallback should appear automatically
6. In fallback form:
   - Enter username
   - Enter email
   - Click **"Connect MetaMask Wallet"**
   - Approve connection in MetaMask
   - Click **"Sign Up & Continue"**

**Expected Result:**
- Fallback form appears on biometric failure
- Can connect MetaMask wallet
- Can create account and proceed to dashboard

---

### 2. Test Multi-Document Upload with Categories

#### Path: `/dashboard` → Upload Documents Section

**Steps:**
1. After logging in, go to Dashboard
2. In the **"Upload Documents"** card:
   - Select a category from dropdown:
     - **Educational** (for degrees, marksheets)
     - **Health** (for medical records)
     - **Job** (for resumes, contracts)
     - **Land** (for property documents)
     - **Vehicle** (for vehicle registration)
   - Optionally add a description
   - **Option A:** Click upload area and select files
   - **Option B:** Drag and drop files onto upload area
3. Wait for upload to complete
4. QR code should automatically appear after upload

**Expected Result:**
- Files upload successfully
- Documents are categorized correctly
- AI detects document type
- QR code is generated automatically

---

### 3. Test Enhanced QR Code with Access Control

#### Path: `/dashboard` → Click "QR" button on any document

**Steps:**
1. After uploading a document, QR code modal opens automatically
2. Or click **"QR"** button on any document in the list
3. Test **"Can be accessed"** button:
   - Click the button
   - View current access permissions
   - See what information is visible/hidden
4. Test **"Edit what can be shown"** button:
   - Click the button
   - Toggle switches for:
     - Show Full Document
     - Show Metadata
     - Show Verification Status
     - Show Owner Information
   - Add a custom message (optional)
   - Click **"Save Permissions"**
5. Test other buttons:
   - **Copy** - Copies verification link
   - **Download** - Downloads QR code as PNG
   - **Share** - Shares via native share API

**Expected Result:**
- QR code displays correctly
- Access control buttons work
- Permissions can be edited and saved
- Copy/download/share functions work

---

### 4. Test Enhanced Wallet Integration

#### Path: `/dashboard` → Top right corner

**Steps:**
1. Look for wallet connection button in top right
2. If not connected:
   - Click **"Connect Wallet"**
   - Approve in MetaMask
3. If connected:
   - See wallet address displayed
   - Click **"Sign"** button
   - Enter a message in the dialog
   - Click **"Sign Message"**
   - Approve signing in MetaMask
4. Test copy address:
   - Click on wallet address
   - Address is copied to clipboard
5. Test disconnect:
   - Click **"Disconnect"** button

**Expected Result:**
- Wallet connects successfully
- Address is displayed and can be copied
- Can sign messages
- Signatures are stored
- Can disconnect wallet

---

### 5. Test Document Categories Filter

#### Path: `/dashboard` → Documents List

**Steps:**
1. Upload documents in different categories
2. Use the **Filter** dropdown:
   - Select "All Types" - shows all documents
   - Select "Educational" - shows only educational docs
   - Select "Health" - shows only health docs
   - Select "Job" - shows only job docs
   - Select "Land" - shows only land docs
   - Select "Vehicle" - shows only vehicle docs

**Expected Result:**
- Filter works correctly
- Only documents of selected category are shown

---

### 6. Test Search Functionality

#### Path: `/dashboard` → Search bar

**Steps:**
1. Type in the search bar:
   - Document name
   - Document type
   - CID (IPFS hash)
2. Results filter in real-time

**Expected Result:**
- Search works instantly
- Filters documents by name, type, or CID

---

### 7. Test Multi-Document QR Code

#### Path: `/dashboard` → "Multi-Document QR" button

**Steps:**
1. Upload multiple documents
2. Click **"Multi-Document QR"** button (top right of documents list)
3. QR code modal opens
4. Scan QR code or copy link
5. Test verification page with multi-document link

**Expected Result:**
- Multi-document QR code is generated
- Link contains all document IDs
- Verification page shows all documents

---

### 8. Test Document Verification

#### Path: `/verification` or via QR code link

**Steps:**
1. Generate a QR code for a document
2. Copy the verification link
3. Open in new tab or navigate to `/verification`
4. Paste the link or scan QR code
5. View verification details

**Expected Result:**
- Document is verified
- Shows document details
- Shows blockchain hash (CID)
- Shows verification status

---

## 🧪 Complete Testing Checklist

### Authentication
- [ ] Password login works
- [ ] WebAuthn biometric registration works
- [ ] WebAuthn biometric login works
- [ ] Face recognition registration works
- [ ] Face recognition login works
- [ ] Biometric fallback appears on failure
- [ ] Fallback signup with MetaMask works

### Document Management
- [ ] Upload single document works
- [ ] Upload multiple documents works
- [ ] Drag-and-drop works
- [ ] Category selection works
- [ ] Description field works
- [ ] AI document detection works
- [ ] IPFS upload works
- [ ] Document verification works

### QR Code Features
- [ ] Single document QR code generates
- [ ] Multi-document QR code generates
- [ ] "Can be accessed" button works
- [ ] "Edit what can be shown" button works
- [ ] Permission toggles work
- [ ] Custom message saves
- [ ] Copy link works
- [ ] Download QR code works
- [ ] Share QR code works

### Wallet Integration
- [ ] MetaMask detection works
- [ ] Wallet connection works
- [ ] Address display works
- [ ] Copy address works
- [ ] Sign message works
- [ ] Signature storage works
- [ ] Disconnect works
- [ ] Account change detection works

### Dashboard Features
- [ ] Search works
- [ ] Filter by category works
- [ ] Filter by type works
- [ ] Document list displays correctly
- [ ] Stats cards show correct data
- [ ] Profile update works

---

## 🐛 Troubleshooting

### Issue: Dev server not running
**Solution:**
```powershell
cd "C:\Users\Saanvi\Downloads\own-your-chain-main (1) (1)\own-your-chain-main"
npm run dev
```

### Issue: MetaMask not connecting
**Solution:**
- Make sure MetaMask extension is installed
- Check if MetaMask is unlocked
- Try refreshing the page
- Check browser console for errors

### Issue: Face recognition not working
**Solution:**
- Check if camera permissions are granted
- Verify face-api.js models are in `public/models/`
- Check browser console for model loading errors

### Issue: Documents not uploading
**Solution:**
- Check IPFS configuration in `.env`
- Verify file size is under 10MB
- Check file type is supported (PDF, images, DOC)
- Check browser console for errors

### Issue: QR code not generating
**Solution:**
- Check if document was uploaded successfully
- Verify document has a CID
- Check browser console for errors

---

## 🎯 Next Steps After Testing

1. **Set up Backend:**
   - Choose Node.js/Express or Supabase
   - Set up database
   - Configure API endpoints
   - Replace localStorage with API calls

2. **Configure IPFS:**
   - Get Pinata API keys
   - Or set up web3.storage
   - Update `.env` file

3. **Deploy:**
   - Build production version: `npm run build`
   - Deploy frontend (Vercel, Netlify, etc.)
   - Deploy backend (if using Node.js)
   - Configure environment variables

4. **Production Checklist:**
   - [ ] Replace localStorage with backend API
   - [ ] Set up proper authentication
   - [ ] Configure IPFS pinning
   - [ ] Set up error monitoring
   - [ ] Configure analytics
   - [ ] Set up CI/CD pipeline

---

## 📞 Need Help?

If you encounter any issues:
1. Check browser console for errors
2. Check terminal for server errors
3. Verify all dependencies are installed
4. Check environment variables are set
5. Review the error messages for clues

Happy Testing! 🚀

