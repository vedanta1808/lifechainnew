/**
 * Reminder System
 * Handles automatic reminders for pending uploads, expired documents, and unverified documents
 */

import { DocumentStatusData, needsReminder, calculateNextReminder } from "./documentStatus";

export interface Reminder {
  id: string;
  documentId: string;
  documentName: string;
  type: "pending_upload" | "expired" | "unverified" | "expiring_soon";
  message: string;
  priority: "low" | "medium" | "high" | "urgent";
  scheduledFor: string;
  sent: boolean;
  sentAt?: string;
}

/**
 * Get all reminders for documents
 */
export const getReminders = async (documents: DocumentStatusData[]): Promise<Reminder[]> => {
  const reminders: Reminder[] = [];

  for (const doc of documents) {
    const { needs, reason } = needsReminder(doc);

    if (needs) {
      const reminderType = getReminderType(doc);
      const priority = getReminderPriority(doc, reminderType);
      const scheduledFor = calculateNextReminder(doc, doc.lastReminder);

      reminders.push({
        id: `reminder-${doc.id}-${Date.now()}`,
        documentId: doc.id,
        documentName: doc.name,
        type: reminderType,
        message: reason,
        priority,
        scheduledFor: scheduledFor.toISOString(),
        sent: false,
      });
    }
  }

  return reminders.sort((a, b) => {
    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
};

/**
 * Determine reminder type
 */
const getReminderType = (doc: DocumentStatusData): Reminder["type"] => {
  if (doc.status === "expired") {
    return "expired";
  }

  if (doc.expiresAt) {
    const daysUntilExpiry = Math.floor(
      (new Date(doc.expiresAt).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
      return "expiring_soon";
    }
  }

  if (doc.status === "pending") {
    return "unverified";
  }

  if (doc.status === "not_uploaded") {
    return "pending_upload";
  }

  return "unverified";
};

/**
 * Determine reminder priority
 */
const getReminderPriority = (
  doc: DocumentStatusData,
  type: Reminder["type"]
): Reminder["priority"] => {
  if (doc.status === "expired" || doc.status === "tampered") {
    return "urgent";
  }

  if (type === "expiring_soon") {
    const daysUntilExpiry = doc.expiresAt
      ? Math.floor(
          (new Date(doc.expiresAt).getTime() - new Date().getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : Infinity;

    if (daysUntilExpiry <= 1) {
      return "urgent";
    }
    if (daysUntilExpiry <= 3) {
      return "high";
    }
    return "medium";
  }

  if (type === "unverified") {
    const daysSinceUpload = doc.uploadedAt
      ? Math.floor(
          (new Date().getTime() - new Date(doc.uploadedAt).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

    if (daysSinceUpload >= 7) {
      return "high";
    }
    if (daysSinceUpload >= 3) {
      return "medium";
    }
    return "low";
  }

  return "medium";
};

/**
 * Check if reminder should be sent now
 */
export const shouldSendReminder = (reminder: Reminder): boolean => {
  if (reminder.sent) {
    return false;
  }

  const scheduledDate = new Date(reminder.scheduledFor);
  const now = new Date();

  return scheduledDate <= now;
};

/**
 * Mark reminder as sent
 */
export const markReminderSent = async (reminderId: string): Promise<boolean> => {
  try {
    // In production, update in database
    // For demo, update localStorage
    const reminders = JSON.parse(
      localStorage.getItem("reminders") || "[]"
    );
    const index = reminders.findIndex((r: Reminder) => r.id === reminderId);
    
    if (index !== -1) {
      reminders[index].sent = true;
      reminders[index].sentAt = new Date().toISOString();
      localStorage.setItem("reminders", JSON.stringify(reminders));
      return true;
    }
    
    return false;
  } catch (error) {
    console.error("Error marking reminder as sent:", error);
    return false;
  }
};

/**
 * Get reminders that need to be sent now
 */
export const getPendingReminders = async (): Promise<Reminder[]> => {
  const reminders = JSON.parse(localStorage.getItem("reminders") || "[]");
  return reminders.filter((r: Reminder) => shouldSendReminder(r));
};

/**
 * Schedule reminders for documents
 */
export const scheduleReminders = async (
  documents: DocumentStatusData[]
): Promise<void> => {
  const reminders = await getReminders(documents);
  
  // Save reminders
  const existingReminders = JSON.parse(
    localStorage.getItem("reminders") || "[]"
  );
  
  // Merge and deduplicate
  const merged = [...existingReminders];
  for (const reminder of reminders) {
    const exists = merged.find(
      (r: Reminder) =>
        r.documentId === reminder.documentId && r.type === reminder.type
    );
    
    if (!exists) {
      merged.push(reminder);
    }
  }
  
  localStorage.setItem("reminders", JSON.stringify(merged));
};


