/**
 * Backend API for Hash Storage and Verification
 * Stores only hashes, not files
 */

const express = require("express");
const router = express.Router();

// In-memory storage (replace with database in production)
const hashes = new Map();

/**
 * POST /api/hashes
 * Save hash to database
 */
router.post("/", async (req, res) => {
  try {
    const { hash, fileName } = req.body;

    if (!hash || !fileName) {
      return res.status(400).json({
        success: false,
        message: "Hash and fileName are required",
      });
    }

    // Validate hash format (should be 64 character hex string for SHA-256)
    if (!/^[a-f0-9]{64}$/i.test(hash)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hash format",
      });
    }

    // Store hash (in production, save to database)
    const hashData = {
      hash,
      fileName,
      createdAt: new Date().toISOString(),
    };

    hashes.set("userDocumentHash", hashData);

    res.json({
      success: true,
      message: "Hash saved successfully",
      data: hashData,
    });
  } catch (error) {
    console.error("Error saving hash:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to save hash",
    });
  }
});

/**
 * GET /api/hashes
 * Get saved hash
 */
router.get("/", (req, res) => {
  try {
    const hashData = hashes.get("userDocumentHash");

    if (!hashData) {
      return res.status(404).json({
        success: false,
        message: "No hash found",
      });
    }

    res.json({
      success: true,
      data: hashData,
    });
  } catch (error) {
    console.error("Error getting hash:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get hash",
    });
  }
});

/**
 * POST /api/hashes/compare
 * Compare hash with saved hash
 */
router.post("/compare", (req, res) => {
  try {
    const { hash } = req.body;

    if (!hash) {
      return res.status(400).json({
        success: false,
        message: "Hash is required",
      });
    }

    const savedHashData = hashes.get("userDocumentHash");

    if (!savedHashData) {
      return res.status(404).json({
        success: false,
        message: "No saved hash found. Please upload as User first.",
      });
    }

    const matches = hash === savedHashData.hash;

    res.json({
      success: true,
      matches,
      savedHash: savedHashData.hash,
      message: matches ? "Verified" : "Tampered",
    });
  } catch (error) {
    console.error("Error comparing hashes:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to compare hashes",
    });
  }
});

/**
 * GET /api/hashes/verify/:hash
 * Verify hash via URL parameter
 */
router.get("/verify/:hash", (req, res) => {
  try {
    const { hash } = req.params;

    const savedHashData = hashes.get("userDocumentHash");

    if (!savedHashData) {
      return res.status(404).json({
        success: false,
        message: "No saved hash found",
      });
    }

    const matches = hash === savedHashData.hash;

    res.json({
      success: true,
      verified: matches,
      message: matches ? "Verified" : "Tampered",
      savedHash: savedHashData.hash,
      providedHash: hash,
    });
  } catch (error) {
    console.error("Error verifying hash:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to verify hash",
    });
  }
});

/**
 * DELETE /api/hashes
 * Clear saved hash
 */
router.delete("/", (req, res) => {
  try {
    hashes.delete("userDocumentHash");

    res.json({
      success: true,
      message: "Hash cleared successfully",
    });
  } catch (error) {
    console.error("Error clearing hash:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to clear hash",
    });
  }
});

module.exports = router;

