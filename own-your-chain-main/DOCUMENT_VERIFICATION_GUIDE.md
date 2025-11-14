# Document Verification Feature Guide

## Overview

The Document Verification feature allows two roles to upload documents:
- **User**: Uploads a document for verification
- **Issuer**: Uploads the same document with a cryptographic signature

The system compares both documents and displays:
- ✅ **VERIFIED** - If documents match and signature is valid
- ❌ **TAMPERED** - If documents don't match or signature is invalid

## How to Use

### Step 1: Access the Verification Page

Navigate to: **http://localhost:5173/document-verification**

Or add a link in your navigation:
```tsx
<Link to="/document-verification">Document Verification</Link>
```

### Step 2: Upload User Document

1. Click on the **"User"** tab
2. Click **"Click to upload"** or drag and drop a file
3. Wait for upload to complete
4. Document details will be displayed
5. Click **"View QR Code"** to see the QR code

### Step 3: Upload Issuer Document

1. Click on the **"Issuer"** tab
2. Click **"Click to upload"** or drag and drop the **same file**
3. System will automatically generate a cryptographic signature
4. Document details with signature will be displayed
5. Click **"View QR Code"** to see the QR code

### Step 4: Verify Documents

1. Once both documents are uploaded, click **"Verify Documents"** button
2. System will:
   - Compare document hashes (CIDs)
   - Verify the cryptographic signature
   - Display the result

### Step 5: View Results

**If VERIFIED:**
- Green badge with checkmark
- Message: "Documents match and signature is valid. Document is VERIFIED."

**If TAMPERED:**
- Red badge with X mark
- Message explaining why verification failed

## QR Code Features

Each uploaded document gets a QR code that:
- Contains a verification link
- Can be scanned to view the document
- Links to the verification page with document details

### To View QR Code:
1. After uploading, click **"View QR Code"** button
2. QR code modal will open
3. Scan with any QR code reader app
4. Or copy the verification link

## Backend Setup

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Start Backend Server

```bash
npm run dev
```

Server runs on: `http://localhost:3000`

### 3. Update Frontend Environment

Create/update `.env` file in project root:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### 4. Restart Frontend

```bash
npm run dev
```

## Technical Details

### Document Comparison

The system compares documents using:
1. **IPFS CID (Content Identifier)**: Hash of the document content
2. If CIDs match → Documents are identical
3. If CIDs don't match → Documents are different (tampered)

### Cryptographic Signature

**Current Implementation (Demo):**
- Uses SHA-256 hash-based signature
- Format: `sig_<64-character-hex-hash>`
- Generated from: `CID + File Content`

**Production Implementation:**
- Use RSA or ECDSA with private/public keys
- Store issuer public keys in database
- Verify signatures using public key cryptography

### File Flow

```
User Upload:
File → IPFS Upload → CID Generation → Storage → QR Code

Issuer Upload:
File → IPFS Upload → CID Generation → Signature Generation → Storage → QR Code

Verification:
Compare CIDs → Verify Signature → Display Result
```

## API Integration

The frontend can optionally use the backend API:

```typescript
// Upload User Document
const response = await fetch('http://localhost:3000/api/verification/upload', {
  method: 'POST',
  body: formData, // Contains file and role
});

// Upload Issuer Document
const response = await fetch('http://localhost:3000/api/verification/upload', {
  method: 'POST',
  body: formData, // Contains file and role='issuer'
});

// Verify Documents
const response = await fetch('http://localhost:3000/api/verification/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userDocumentId: 'uuid',
    issuerDocumentId: 'uuid',
  }),
});
```

## Testing Scenarios

### Scenario 1: Verified Document
1. Upload same file as User and Issuer
2. Click Verify
3. **Expected:** ✅ VERIFIED

### Scenario 2: Tampered Document
1. Upload file A as User
2. Upload file B (different file) as Issuer
3. Click Verify
4. **Expected:** ❌ TAMPERED (documents don't match)

### Scenario 3: Invalid Signature
1. Upload same file as User and Issuer
2. Manually modify signature in storage
3. Click Verify
4. **Expected:** ❌ TAMPERED (signature invalid)

## Troubleshooting

### Issue: Documents not uploading
- Check file size (max 10MB)
- Check file type (PDF, images, DOC)
- Check browser console for errors
- Verify IPFS configuration

### Issue: Verification always shows TAMPERED
- Ensure you're uploading the **exact same file** for both User and Issuer
- Check that file wasn't modified between uploads
- Verify signature generation is working

### Issue: Backend not responding
- Check if backend server is running: `http://localhost:3000/health`
- Verify CORS is configured correctly
- Check backend console for errors

### Issue: QR code not generating
- Check if document was uploaded successfully
- Verify document has a CID
- Check browser console for errors

## Production Checklist

- [ ] Replace demo signatures with real cryptographic signatures
- [ ] Implement proper key management
- [ ] Add authentication/authorization
- [ ] Set up database for document storage
- [ ] Configure IPFS pinning service
- [ ] Add rate limiting
- [ ] Implement logging
- [ ] Set up monitoring
- [ ] Configure HTTPS
- [ ] Add input validation
- [ ] Implement error handling

## Files Created

- `src/pages/DocumentVerification.tsx` - Main verification page
- `src/utils/signature.ts` - Signature generation/verification utilities
- `backend/server.js` - Express.js backend server
- `backend/api/verification.ts` - API route handlers
- `backend/package.json` - Backend dependencies

## Next Steps

1. Set up backend server
2. Test the verification flow
3. Integrate with production IPFS
4. Implement real cryptographic signatures
5. Add authentication
6. Deploy to production

Happy Verifying! 🔐

