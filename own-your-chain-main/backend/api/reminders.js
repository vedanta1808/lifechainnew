/**
 * Backend API for Reminders
 * Handles automatic reminder scheduling and notifications
 */

const express = require("express");
const router = express.Router();

// In-memory storage (replace with database in production)
const reminders = new Map();
const documentStatuses = new Map();

/**
 * POST /api/reminders/schedule
 * Schedule reminders for documents
 */
router.post("/schedule", async (req, res) => {
  try {
    const { documents } = req.body;

    if (!documents || !Array.isArray(documents)) {
      return res.status(400).json({
        success: false,
        message: "Documents array is required",
      });
    }

    const scheduledReminders = [];

    for (const doc of documents) {
      // Check if document needs reminder
      const needsReminder = checkNeedsReminder(doc);

      if (needsReminder.needs) {
        const reminder = {
          id: `reminder-${doc.id}-${Date.now()}`,
          documentId: doc.id,
          documentName: doc.name,
          type: getReminderType(doc),
          message: needsReminder.reason,
          priority: getReminderPriority(doc),
          scheduledFor: calculateNextReminder(doc).toISOString(),
          sent: false,
          createdAt: new Date().toISOString(),
        };

        reminders.set(reminder.id, reminder);
        scheduledReminders.push(reminder);
      }
    }

    res.json({
      success: true,
      reminders: scheduledReminders,
      count: scheduledReminders.length,
    });
  } catch (error) {
    console.error("Error scheduling reminders:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to schedule reminders",
    });
  }
});

/**
 * GET /api/reminders
 * Get all pending reminders
 */
router.get("/", (req, res) => {
  try {
    const now = new Date();
    const pendingReminders = Array.from(reminders.values()).filter(
      (reminder) => !reminder.sent && new Date(reminder.scheduledFor) <= now
    );

    // Sort by priority
    pendingReminders.sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    res.json({
      success: true,
      reminders: pendingReminders,
      count: pendingReminders.length,
    });
  } catch (error) {
    console.error("Error getting reminders:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get reminders",
    });
  }
});

/**
 * POST /api/reminders/:id/dismiss
 * Mark reminder as sent/dismissed
 */
router.post("/:id/dismiss", (req, res) => {
  try {
    const { id } = req.params;
    const reminder = reminders.get(id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found",
      });
    }

    reminder.sent = true;
    reminder.sentAt = new Date().toISOString();
    reminders.set(id, reminder);

    res.json({
      success: true,
      message: "Reminder dismissed",
    });
  } catch (error) {
    console.error("Error dismissing reminder:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to dismiss reminder",
    });
  }
});

/**
 * GET /api/reminders/stats
 * Get reminder statistics
 */
router.get("/stats", (req, res) => {
  try {
    const allReminders = Array.from(reminders.values());
    const stats = {
      total: allReminders.length,
      pending: allReminders.filter((r) => !r.sent).length,
      sent: allReminders.filter((r) => r.sent).length,
      byPriority: {
        urgent: allReminders.filter((r) => r.priority === "urgent").length,
        high: allReminders.filter((r) => r.priority === "high").length,
        medium: allReminders.filter((r) => r.priority === "medium").length,
        low: allReminders.filter((r) => r.priority === "low").length,
      },
      byType: {
        expired: allReminders.filter((r) => r.type === "expired").length,
        expiring_soon: allReminders.filter((r) => r.type === "expiring_soon").length,
        unverified: allReminders.filter((r) => r.type === "unverified").length,
        pending_upload: allReminders.filter((r) => r.type === "pending_upload").length,
      },
    };

    res.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error("Error getting reminder stats:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to get reminder stats",
    });
  }
});

// Helper functions

const checkNeedsReminder = (doc) => {
  const now = new Date();

  // Check for expired
  if (doc.expiresAt && new Date(doc.expiresAt) < now) {
    return {
      needs: true,
      reason: "Document has expired",
    };
  }

  // Check for expiring soon
  if (doc.expiresAt) {
    const daysUntilExpiry = Math.floor(
      (new Date(doc.expiresAt) - now) / (1000 * 60 * 60 * 24)
    );
    if (daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
      return {
        needs: true,
        reason: `Document expires in ${daysUntilExpiry} days`,
      };
    }
  }

  // Check for pending verification
  if (doc.uploadedAt && !doc.verifiedAt) {
    const daysSinceUpload = Math.floor(
      (now - new Date(doc.uploadedAt)) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceUpload >= 3) {
      return {
        needs: true,
        reason: "Document pending verification for 3+ days",
      };
    }
  }

  return { needs: false, reason: "" };
};

const getReminderType = (doc) => {
  if (doc.expiresAt && new Date(doc.expiresAt) < new Date()) {
    return "expired";
  }
  if (doc.expiresAt) {
    const daysUntilExpiry = Math.floor(
      (new Date(doc.expiresAt) - new Date()) / (1000 * 60 * 60 * 24)
    );
    if (daysUntilExpiry <= 7) {
      return "expiring_soon";
    }
  }
  if (doc.uploadedAt && !doc.verifiedAt) {
    return "unverified";
  }
  return "pending_upload";
};

const getReminderPriority = (doc) => {
  if (doc.expiresAt && new Date(doc.expiresAt) < new Date()) {
    return "urgent";
  }
  if (doc.expiresAt) {
    const daysUntilExpiry = Math.floor(
      (new Date(doc.expiresAt) - new Date()) / (1000 * 60 * 60 * 24)
    );
    if (daysUntilExpiry <= 1) {
      return "urgent";
    }
    if (daysUntilExpiry <= 3) {
      return "high";
    }
  }
  if (doc.uploadedAt && !doc.verifiedAt) {
    const daysSinceUpload = Math.floor(
      (new Date() - new Date(doc.uploadedAt)) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceUpload >= 7) {
      return "high";
    }
    if (daysSinceUpload >= 3) {
      return "medium";
    }
  }
  return "medium";
};

const calculateNextReminder = (doc) => {
  const now = new Date();
  const reminderCount = doc.reminderCount || 0;

  if (doc.expiresAt && new Date(doc.expiresAt) < now) {
    // Expired: remind daily
    return new Date(now.getTime() + 24 * 60 * 60 * 1000);
  }

  if (doc.uploadedAt && !doc.verifiedAt) {
    // Pending: remind every 3 days
    const days = Math.max(1, 3 - reminderCount);
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }

  if (doc.expiresAt) {
    const daysUntilExpiry = Math.floor(
      (new Date(doc.expiresAt) - now) / (1000 * 60 * 60 * 24)
    );
    if (daysUntilExpiry <= 7) {
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }
  }

  return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
};

module.exports = router;

