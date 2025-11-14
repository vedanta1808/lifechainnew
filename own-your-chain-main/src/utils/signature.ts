/**
 * Cryptographic Signature Utilities
 * Generates and verifies document signatures
 * Uses Web Crypto API for demo signatures
 */

/**
 * Generate a cryptographic signature for a document
 * @param file - File to sign
 * @param cid - IPFS CID of the document
 * @returns Signature string
 */
export const generateDocumentSignature = async (
  file: File,
  cid: string
): Promise<string> => {
  try {
    // Create a hash of the file content and CID
    const fileBuffer = await file.arrayBuffer();
    const combinedData = new TextEncoder().encode(
      `${cid}-${new Uint8Array(fileBuffer).toString()}`
    );

    // Generate hash using Web Crypto API
    const hashBuffer = await crypto.subtle.digest("SHA-256", combinedData);
    const hashArray = Array.from(new Uint8Array(hashBuffer));

    // Convert to hex string (demo signature)
    const signature = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    // In production, this would use a private key for signing
    // For demo, we're using a hash-based signature
    return `sig_${signature}`;
  } catch (error) {
    console.error("Error generating signature:", error);
    throw new Error("Failed to generate signature");
  }
};

/**
 * Verify a document signature
 * @param file - File to verify
 * @param cid - IPFS CID of the document
 * @param signature - Signature to verify
 * @returns True if signature is valid
 */
export const verifyDocumentSignature = async (
  file: File,
  cid: string,
  signature: string
): Promise<boolean> => {
  try {
    // Generate expected signature
    const expectedSignature = await generateDocumentSignature(file, cid);

    // Compare signatures
    return signature === expectedSignature;
  } catch (error) {
    console.error("Error verifying signature:", error);
    return false;
  }
};

/**
 * Generate signature using a private key (for production)
 * This would use actual cryptographic signing with a private key
 */
export const generateSignedSignature = async (
  file: File,
  cid: string,
  privateKey: CryptoKey
): Promise<string> => {
  try {
    const fileBuffer = await file.arrayBuffer();
    const data = new TextEncoder().encode(
      `${cid}-${new Uint8Array(fileBuffer).toString()}`
    );

    // Sign with private key
    const signature = await crypto.subtle.sign(
      {
        name: "RSASSA-PKCS1-v1_5",
      },
      privateKey,
      data
    );

    // Convert to base64
    return btoa(String.fromCharCode(...new Uint8Array(signature)));
  } catch (error) {
    console.error("Error generating signed signature:", error);
    throw new Error("Failed to generate signed signature");
  }
};

/**
 * Verify signature using a public key (for production)
 */
export const verifySignedSignature = async (
  file: File,
  cid: string,
  signature: string,
  publicKey: CryptoKey
): Promise<boolean> => {
  try {
    const fileBuffer = await file.arrayBuffer();
    const data = new TextEncoder().encode(
      `${cid}-${new Uint8Array(fileBuffer).toString()}`
    );

    // Convert signature from base64
    const signatureBuffer = Uint8Array.from(
      atob(signature),
      (c) => c.charCodeAt(0)
    );

    // Verify signature
    const isValid = await crypto.subtle.verify(
      {
        name: "RSASSA-PKCS1-v1_5",
      },
      publicKey,
      signatureBuffer,
      data
    );

    return isValid;
  } catch (error) {
    console.error("Error verifying signed signature:", error);
    return false;
  }
};

