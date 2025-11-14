# QR-Code-Based Verification System Guide

## ✅ Implementation Complete

A clean, hash-based verification system has been implemented in the Dashboard with User/Issuer roles.

## 🎯 Features

### Dashboard Verify Section
- Two buttons: **User** and **Issuer**
- Clean UI with proper validation
- Hash-based verification (no file storage)
- QR code generation with hash values

### User Flow
1. Click **"User"** button
2. Upload document (PDF/image)
3. File is automatically hashed (SHA-256)
4. Hash is saved to database
5. Message displayed: **"File uploaded, hashed and saved."**
6. QR code generated containing the hash value

### Issuer Flow
1. Click **"Issuer"** button
2. Upload the same document
3. File is hashed
4. Hash is compared with saved hash
5. Result displayed:
   - ✅ **"Verified"** - if hashes match
   - ❌ **"Tampered"** - if hashes don't match

## 📁 Files Created

### Frontend
- `src/components/VerifySection.tsx` - Main verify component in Dashboard
- `src/utils/verification.ts` - Hash generation and comparison utilities
- `src/pages/VerifyHash.tsx` - QR code verification page

### Backend
- `backend/api/hashes.js` - API routes for hash storage (stores only hashes)
- Updated `backend/server.js` - Integrated hash routes

## 🚀 How to Use

### Step 1: Access Dashboard
Navigate to: `http://localhost:5173/dashboard`

### Step 2: Find Verify Section
Scroll down to see the **"Verify"** card with two buttons.

### Step 3: Upload as User
1. Click **"User"** button
2. Click **"Click to upload"** or drag and drop a PDF/image
3. Wait for upload and hashing
4. See message: **"File uploaded, hashed and saved."**
5. Click **"Generate QR Code"** to view QR code with hash

### Step 4: Verify as Issuer
1. Click **"Issuer"** button
2. Upload the **same file** you uploaded as User
3. System automatically:
   - Hashes the file
   - Compares with saved hash
   - Displays result: **"Verified"** or **"Tampered"**

## 🔐 Technical Details

### Hash Generation
- Uses **SHA-256** algorithm
- Hash is 64-character hexadecimal string
- Generated from file content (ArrayBuffer)

### Hash Storage
- **Backend stores only hash, not the file**
- Hash stored in database (localStorage for demo)
- Includes: hash, fileName, createdAt

### QR Code Content
- QR code contains: `http://localhost:5173/verify?hash=<hash-value>`
- Scanning QR code opens verification page
- Verification page compares hash automatically

### Comparison Logic
```typescript
// User uploads → hash saved
hash1 = SHA256(file1)

// Issuer uploads → hash generated
hash2 = SHA256(file2)

// Compare
if (hash1 === hash2) → "Verified"
else → "Tampered"
```

## 🔌 Backend API

### Save Hash
**POST** `/api/hashes`
```json
{
  "hash": "abc123...",
  "fileName": "document.pdf"
}
```

### Get Hash
**GET** `/api/hashes`
Returns saved hash data

### Compare Hash
**POST** `/api/hashes/compare`
```json
{
  "hash": "abc123..."
}
```
Returns: `{ matches: true/false, message: "Verified"/"Tampered" }`

### Verify via URL
**GET** `/api/hashes/verify/:hash`
Returns verification result

## 📱 QR Code Scanning

1. Generate QR code after User upload
2. Scan with any QR code reader
3. Opens: `/verify?hash=<hash-value>`
4. Page automatically verifies the hash
5. Shows result: Verified or Tampered

## ✅ Validation

- File type validation (PDF, images only)
- File size validation (max 10MB)
- Hash format validation (64-char hex)
- Error handling for all operations
- Loading states for better UX

## 🎨 UI Features

- Clean, modern design
- Role-based button selection
- Visual feedback (Verified/Tampered badges)
- QR code modal dialog
- Hash display for transparency
- Success/error messages

## 🔄 Workflow

```
User Upload:
File → Hash (SHA-256) → Save to DB → Generate QR Code

Issuer Upload:
File → Hash (SHA-256) → Compare with saved → Display Result

QR Code Scan:
Scan → Extract hash → Compare → Display Result
```

## 🛠️ Setup Backend (Optional)

```bash
cd backend
npm install
npm run dev
```

Backend runs on: `http://localhost:3000`

Update frontend `.env`:
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## 📝 Notes

- **No file storage**: Backend stores only hashes
- **Secure**: SHA-256 is cryptographically secure
- **Fast**: Hash comparison is instant
- **Scalable**: Can handle many verifications
- **Privacy**: Original files never stored

## 🧪 Testing

### Test Verified Document
1. Upload file as User
2. Upload **same file** as Issuer
3. **Expected:** ✅ Verified

### Test Tampered Document
1. Upload file A as User
2. Upload file B (different) as Issuer
3. **Expected:** ❌ Tampered

### Test QR Code
1. Upload as User
2. Generate QR code
3. Scan QR code
4. **Expected:** Opens verification page with result

## 🎉 Ready to Use!

The verification system is fully functional and ready to test. Go to Dashboard and try it out!

