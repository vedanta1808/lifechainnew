/**
 * Express.js Backend Server for LifeChain
 * Handles document verification, signature generation, and QR code generation
 */

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// Import routes
const hashRoutes = require("./api/hashes");
const reminderRoutes = require("./api/reminders");
const roleRoutes = require("./api/roles");

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage });

// In-memory storage (replace with database in production)
const documents = new Map();
const signatures = new Map();

/**
 * Generate cryptographic signature for a document
 */
const generateSignature = (cid, fileBuffer) => {
  const hash = crypto.createHash("sha256");
  hash.update(cid);
  hash.update(fileBuffer);
  return `sig_${hash.digest("hex")}`;
};

/**
 * Verify signature
 */
const verifySignature = (cid, fileBuffer, signature) => {
  const expectedSignature = generateSignature(cid, fileBuffer);
  return signature === expectedSignature;
};

// Routes

/**
 * POST /api/verification/upload
 * Upload document as User or Issuer
 */
app.post("/api/verification/upload", upload.single("file"), async (req, res) => {
  try {
    const { role } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    if (!role || !["user", "issuer"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Must be 'user' or 'issuer'",
      });
    }

    // Generate CID (in production, upload to IPFS)
    const fileBuffer = file.buffer;
    const hash = crypto.createHash("sha256");
    hash.update(fileBuffer);
    const cid = `Qm${hash.digest("hex")}`;

    // Generate signature if issuer
    let signature = null;
    if (role === "issuer") {
      signature = generateSignature(cid, fileBuffer);
      signatures.set(cid, signature);
    }

    const document = {
      id: crypto.randomUUID(),
      name: file.originalname,
      cid,
      ipfsUrl: `https://ipfs.io/ipfs/${cid}`,
      signature,
      role,
      uploadedAt: new Date().toISOString(),
    };

    documents.set(document.id, document);

    res.json({
      success: true,
      document,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Upload failed",
    });
  }
});

/**
 * POST /api/verification/verify
 * Compare and verify documents
 */
app.post("/api/verification/verify", async (req, res) => {
  try {
    const { userDocumentId, issuerDocumentId } = req.body;

    if (!userDocumentId || !issuerDocumentId) {
      return res.status(400).json({
        success: false,
        message: "Both document IDs are required",
      });
    }

    const userDoc = documents.get(userDocumentId);
    const issuerDoc = documents.get(issuerDocumentId);

    if (!userDoc || !issuerDoc) {
      return res.status(404).json({
        success: false,
        message: "One or both documents not found",
      });
    }

    // Compare CIDs
    const documentsMatch = userDoc.cid === issuerDoc.cid;

    // Verify signature
    let signatureValid = true;
    if (issuerDoc.signature) {
      // In production, verify using public key
      const storedSignature = signatures.get(issuerDoc.cid);
      signatureValid = storedSignature === issuerDoc.signature;
    }

    const verified = documentsMatch && signatureValid;
    const message = verified
      ? "Documents match and signature is valid. Document is VERIFIED."
      : documentsMatch
      ? "Documents match but signature is invalid."
      : "Documents do not match. Document may be TAMPERED.";

    res.json({
      success: true,
      verified,
      message,
      details: {
        documentsMatch,
        signatureValid,
        userDocument: userDoc,
        issuerDocument: issuerDoc,
      },
    });
  } catch (error) {
    console.error("Verification error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Verification failed",
    });
  }
});

/**
 * GET /api/verification/:documentId
 * Get document by ID
 */
app.get("/api/verification/:documentId", (req, res) => {
  try {
    const { documentId } = req.params;
    const document = documents.get(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    res.json({
      success: true,
      document,
    });
  } catch (error) {
    console.error("Error getting document:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get document",
    });
  }
});

/**
 * GET /api/verification/qr/:documentId
 * Generate QR code data for document
 */
app.get("/api/verification/qr/:documentId", (req, res) => {
  try {
    const { documentId } = req.params;
    const document = documents.get(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const baseUrl = req.protocol + "://" + req.get("host");
    const qrUrl = `${baseUrl}/verification?doc=${documentId}&cid=${document.cid}&role=${document.role}`;

    res.json({
      success: true,
      qrUrl,
      document,
    });
  } catch (error) {
    console.error("Error generating QR code:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to generate QR code",
    });
  }
});

// Hash routes (stores only hashes, not files)
app.use("/api/hashes", hashRoutes);

// Reminder routes
app.use("/api/reminders", reminderRoutes);

// Role-based access control routes
app.use("/api/roles", roleRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 LifeChain Backend Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
});

module.exports = app;

