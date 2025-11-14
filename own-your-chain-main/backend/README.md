# LifeChain Backend API

Backend server for document verification with User/Issuer roles and cryptographic signatures.

## Features

- ✅ User document upload
- ✅ Issuer document upload with cryptographic signature
- ✅ Document comparison and verification
- ✅ Signature verification
- ✅ QR code generation for documents
- ✅ RESTful API endpoints

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### Upload Document

**POST** `/api/verification/upload`

Upload a document as User or Issuer.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `file`: File to upload
  - `role`: `"user"` or `"issuer"`

**Response:**
```json
{
  "success": true,
  "document": {
    "id": "uuid",
    "name": "document.pdf",
    "cid": "Qm...",
    "ipfsUrl": "https://ipfs.io/ipfs/Qm...",
    "signature": "sig_...",
    "role": "issuer",
    "uploadedAt": "2025-11-14T..."
  }
}
```

### Verify Documents

**POST** `/api/verification/verify`

Compare User and Issuer documents and verify signature.

**Request:**
```json
{
  "userDocumentId": "uuid",
  "issuerDocumentId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "verified": true,
  "message": "Documents match and signature is valid. Document is VERIFIED.",
  "details": {
    "documentsMatch": true,
    "signatureValid": true,
    "userDocument": {...},
    "issuerDocument": {...}
  }
}
```

### Get Document

**GET** `/api/verification/:documentId`

Get document by ID.

**Response:**
```json
{
  "success": true,
  "document": {...}
}
```

### Get QR Code

**GET** `/api/verification/qr/:documentId`

Get QR code URL for a document.

**Response:**
```json
{
  "success": true,
  "qrUrl": "http://localhost:5173/verification?doc=...",
  "document": {...}
}
```

## How It Works

### User Role
1. User uploads a document
2. Document is hashed and stored
3. QR code is generated for the document

### Issuer Role
1. Issuer uploads the same document
2. Document is hashed
3. Cryptographic signature is generated
4. Signature is stored with the document
5. QR code is generated

### Verification
1. Compare document hashes (CIDs)
2. If hashes match, documents are identical
3. Verify issuer's signature
4. If both match, document is VERIFIED
5. If either fails, document is TAMPERED

## Signature Algorithm

Currently uses SHA-256 hash-based signatures for demo purposes.

**Demo Signature Format:**
```
sig_<64-character-hex-hash>
```

**In Production:**
- Use RSA or ECDSA with private/public key pairs
- Store issuer public keys in database
- Verify signatures using public key cryptography

## Environment Variables

Create a `.env` file:

```env
PORT=3000
NODE_ENV=development
```

## Database Integration

Currently uses in-memory storage. For production:

1. Replace `Map` storage with database (MongoDB, PostgreSQL, etc.)
2. Store documents in database
3. Store signatures securely
4. Implement proper authentication

## Security Considerations

- ✅ File size limits (configure in multer)
- ✅ File type validation
- ✅ Signature verification
- ⚠️ Add authentication middleware
- ⚠️ Add rate limiting
- ⚠️ Add input validation
- ⚠️ Use HTTPS in production
- ⚠️ Implement proper key management

## Testing

Test the API using curl or Postman:

```bash
# Upload User document
curl -X POST http://localhost:3000/api/verification/upload \
  -F "file=@document.pdf" \
  -F "role=user"

# Upload Issuer document
curl -X POST http://localhost:3000/api/verification/upload \
  -F "file=@document.pdf" \
  -F "role=issuer"

# Verify documents
curl -X POST http://localhost:3000/api/verification/verify \
  -H "Content-Type: application/json" \
  -d '{
    "userDocumentId": "uuid",
    "issuerDocumentId": "uuid"
  }'
```

## Frontend Integration

Update frontend `.env` to point to backend:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Then use the API functions from `backend/api/verification.ts` in your React components.
