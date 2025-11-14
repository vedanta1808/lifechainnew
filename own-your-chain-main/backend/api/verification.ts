/**
 * Backend API for Document Verification
 * Handles document comparison and signature verification
 */

import type { Request, Response } from "express";

interface DocumentData {
  id: string;
  name: string;
  cid: string;
  signature?: string;
  role: "user" | "issuer";
}

interface VerificationRequest {
  userDocument: DocumentData;
  issuerDocument: DocumentData;
}

interface VerificationResponse {
  success: boolean;
  verified: boolean;
  message: string;
  details?: {
    documentsMatch: boolean;
    signatureValid: boolean;
  };
}

/**
 * Compare two documents and verify signature
 * POST /api/verification/verify
 */
export const verifyDocuments = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { userDocument, issuerDocument }: VerificationRequest = req.body;

    if (!userDocument || !issuerDocument) {
      res.status(400).json({
        success: false,
        verified: false,
        message: "Both user and issuer documents are required",
      });
      return;
    }

    // Compare document CIDs (hashes)
    const documentsMatch = userDocument.cid === issuerDocument.cid;

    // Verify signature if issuer document has one
    let signatureValid = true;
    if (issuerDocument.signature) {
      // In production, verify signature using public key
      // For demo, we'll do a basic validation
      signatureValid = await verifySignature(
        issuerDocument.cid,
        issuerDocument.signature
      );
    }

    // Determine verification result
    const verified = documentsMatch && signatureValid;
    const message = verified
      ? "Documents match and signature is valid. Document is VERIFIED."
      : documentsMatch
      ? "Documents match but signature is invalid."
      : "Documents do not match. Document may be TAMPERED.";

    const response: VerificationResponse = {
      success: true,
      verified,
      message,
      details: {
        documentsMatch,
        signatureValid,
      },
    };

    res.json(response);
  } catch (error: any) {
    console.error("Verification error:", error);
    res.status(500).json({
      success: false,
      verified: false,
      message: error.message || "Verification failed",
    });
  }
};

/**
 * Verify signature (demo implementation)
 * In production, use actual cryptographic verification
 */
const verifySignature = async (
  cid: string,
  signature: string
): Promise<boolean> => {
  try {
    // Demo: Check if signature format is valid
    // In production, verify using public key cryptography
    if (!signature || !signature.startsWith("sig_")) {
      return false;
    }

    // Extract hash from signature
    const signatureHash = signature.replace("sig_", "");

    // Basic validation: signature should be 64 characters (SHA-256 hex)
    if (signatureHash.length !== 64) {
      return false;
    }

    // In production, you would:
    // 1. Retrieve the issuer's public key
    // 2. Verify the signature against the document hash
    // 3. Return true if signature is valid

    return true;
  } catch (error) {
    console.error("Signature verification error:", error);
    return false;
  }
};

/**
 * Get verification status for a document
 * GET /api/verification/:documentId
 */
export const getVerificationStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { documentId } = req.params;

    // In production, fetch from database
    // For demo, return mock data
    res.json({
      success: true,
      documentId,
      verified: true,
      verifiedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Error getting verification status:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get verification status",
    });
  }
};

/**
 * Generate signature for issuer document
 * POST /api/verification/sign
 */
export const signDocument = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { cid, fileHash } = req.body;

    if (!cid || !fileHash) {
      res.status(400).json({
        success: false,
        message: "CID and file hash are required",
      });
      return;
    }

    // Generate signature
    // In production, use issuer's private key
    const signature = await generateSignature(cid, fileHash);

    res.json({
      success: true,
      signature,
    });
  } catch (error: any) {
    console.error("Error signing document:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to sign document",
    });
  }
};

/**
 * Generate signature (demo implementation)
 */
const generateSignature = async (
  cid: string,
  fileHash: string
): Promise<string> => {
  // In production, use actual cryptographic signing
  // For demo, generate a hash-based signature
  const combined = `${cid}-${fileHash}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(combined);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const signature = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return `sig_${signature}`;
};

