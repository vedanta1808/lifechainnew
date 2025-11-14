/**
 * Document Status Management
 * Handles document statuses: uploaded, not uploaded, verified, pending, expired, tampered
 */

export type DocumentStatus =
  | "uploaded"
  | "not_uploaded"
  | "verified"
  | "pending"
  | "expired"
  | "tampered";

export type UserRole = "user" | "issuer" | "admin";

export interface DocumentStatusData {
  id: string;
  name: string;
  status: DocumentStatus;
  uploadedAt?: string;
  verifiedAt?: string;
  expiresAt?: string;
  hash?: string;
  isTampered?: boolean;
  lastReminder?: string;
  reminderCount?: number;
}

/**
 * Calculate document status based on various factors
 */
export const calculateDocumentStatus = (
  document: DocumentStatusData,
  currentHash?: string
): DocumentStatus => {
  // Check if tampered
  if (document.isTampered || (currentHash && document.hash && currentHash !== document.hash)) {
    return "tampered";
  }

  // Check if expired
  if (document.expiresAt) {
    const expiryDate = new Date(document.expiresAt);
    if (expiryDate < new Date()) {
      return "expired";
    }
  }

  // Check if verified
  if (document.verifiedAt) {
    return "verified";
  }

  // Check if uploaded but not verified
  if (document.uploadedAt && !document.verifiedAt) {
    return "pending";
  }

  // Check if uploaded
  if (document.uploadedAt) {
    return "uploaded";
  }

  // Default: not uploaded
  return "not_uploaded";
};

/**
 * Get status badge color
 */
export const getStatusColor = (status: DocumentStatus): string => {
  switch (status) {
    case "verified":
      return "bg-green-500/20 text-green-400 border-green-500/30";
    case "pending":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    case "expired":
      return "bg-red-500/20 text-red-400 border-red-500/30";
    case "tampered":
      return "bg-red-500/20 text-red-400 border-red-500/30";
    case "uploaded":
      return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "not_uploaded":
      return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    default:
      return "bg-gray-500/20 text-gray-400 border-gray-500/30";
  }
};

/**
 * Get status label
 */
export const getStatusLabel = (status: DocumentStatus): string => {
  switch (status) {
    case "verified":
      return "Verified";
    case "pending":
      return "Pending";
    case "expired":
      return "Expired";
    case "tampered":
      return "Tampered";
    case "uploaded":
      return "Uploaded";
    case "not_uploaded":
      return "Not Uploaded";
    default:
      return "Unknown";
  }
};

/**
 * Check if document needs reminder
 */
export const needsReminder = (document: DocumentStatusData): {
  needs: boolean;
  reason: string;
} => {
  // Check for pending verification
  if (document.status === "pending") {
    const daysSinceUpload = document.uploadedAt
      ? Math.floor(
          (new Date().getTime() - new Date(document.uploadedAt).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

    if (daysSinceUpload >= 3) {
      return {
        needs: true,
        reason: "Document pending verification for 3+ days",
      };
    }
  }

  // Check for expiry
  if (document.expiresAt) {
    const daysUntilExpiry = Math.floor(
      (new Date(document.expiresAt).getTime() - new Date().getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
      return {
        needs: true,
        reason: `Document expires in ${daysUntilExpiry} days`,
      };
    }

    if (daysUntilExpiry <= 0) {
      return {
        needs: true,
        reason: "Document has expired",
      };
    }
  }

  // Check for unverified documents
  if (document.uploadedAt && !document.verifiedAt) {
    const daysSinceUpload = Math.floor(
      (new Date().getTime() - new Date(document.uploadedAt).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (daysSinceUpload >= 1) {
      return {
        needs: true,
        reason: "Document uploaded but not verified",
      };
    }
  }

  return { needs: false, reason: "" };
};

/**
 * Calculate next reminder date (smart scheduling)
 */
export const calculateNextReminder = (
  document: DocumentStatusData,
  lastReminder?: string
): Date => {
  const now = new Date();
  const reminderCount = document.reminderCount || 0;

  // Smart scheduling based on urgency and reminder count
  if (document.status === "expired") {
    // Expired: remind daily
    return new Date(now.getTime() + 24 * 60 * 60 * 1000);
  }

  if (document.status === "pending") {
    // Pending: remind every 3 days, increasing frequency
    const days = Math.max(1, 3 - reminderCount);
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }

  if (document.expiresAt) {
    const daysUntilExpiry = Math.floor(
      (new Date(document.expiresAt).getTime() - now.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (daysUntilExpiry <= 7) {
      // Expiring soon: remind daily
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    } else if (daysUntilExpiry <= 30) {
      // Expiring in a month: remind weekly
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    }
  }

  // Default: remind weekly
  return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
};


