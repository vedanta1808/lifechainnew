/**
 * Backend API for Role-Based Access Control
 * Handles User, Issuer, and Admin roles
 */

const express = require("express");
const router = express.Router();

// In-memory storage (replace with database in production)
const users = new Map();

/**
 * GET /api/roles/permissions
 * Get permissions for current user role
 */
router.get("/permissions", (req, res) => {
  try {
    const role = req.headers["x-user-role"] || "user";

    const permissions = {
      user: {
        canUpload: true,
        canVerify: false,
        canDelete: false,
        canViewAll: false,
        canManageUsers: false,
        canViewReports: false,
      },
      issuer: {
        canUpload: true,
        canVerify: true,
        canDelete: false,
        canViewAll: false,
        canManageUsers: false,
        canViewReports: false,
      },
      admin: {
        canUpload: true,
        canVerify: true,
        canDelete: true,
        canViewAll: true,
        canManageUsers: true,
        canViewReports: true,
      },
    };

    res.json({
      success: true,
      role,
      permissions: permissions[role] || permissions.user,
    });
  } catch (error) {
    console.error("Error getting permissions:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get permissions",
    });
  }
});

/**
 * POST /api/roles/set
 * Set user role (Admin only)
 */
router.post("/set", (req, res) => {
  try {
    const { userId, role } = req.body;
    const currentRole = req.headers["x-user-role"] || "user";

    // Only admin can set roles
    if (currentRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can set user roles",
      });
    }

    if (!["user", "issuer", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    users.set(userId, { role, updatedAt: new Date().toISOString() });

    res.json({
      success: true,
      message: "Role updated successfully",
      user: { id: userId, role },
    });
  } catch (error) {
    console.error("Error setting role:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to set role",
    });
  }
});

/**
 * GET /api/roles/users
 * Get all users (Admin only)
 */
router.get("/users", (req, res) => {
  try {
    const currentRole = req.headers["x-user-role"] || "user";

    if (currentRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can view all users",
      });
    }

    const allUsers = Array.from(users.entries()).map(([id, data]) => ({
      id,
      role: data.role,
      updatedAt: data.updatedAt,
    }));

    res.json({
      success: true,
      users: allUsers,
    });
  } catch (error) {
    console.error("Error getting users:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get users",
    });
  }
});

module.exports = router;


