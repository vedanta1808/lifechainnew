/**
 * Backend API for Document Management
 * This file contains API route handlers for document operations
 * In production, this would be integrated with Supabase or your Node.js backend
 */

import type { Document, DocumentCategory } from "../../src/components/EnhancedDocumentUpload";

// API Base URL - Update this to your backend URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

export interface DocumentResponse {
  success: boolean;
  data?: Document;
  error?: string;
}

export interface DocumentsResponse {
  success: boolean;
  data?: Document[];
  error?: string;
}

/**
 * Upload document to backend
 * @param document - Document object with IPFS CID
 * @returns API response
 */
export const uploadDocument = async (
  document: Document
): Promise<DocumentResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/documents`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify(document),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { success: true, data: data.document };
  } catch (error: any) {
    console.error("Error uploading document:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Get all documents for the current user
 * @returns List of documents
 */
export const getDocuments = async (): Promise<DocumentsResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/documents`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { success: true, data: data.documents };
  } catch (error: any) {
    console.error("Error fetching documents:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Get document by ID
 * @param documentId - Document ID
 * @returns Document data
 */
export const getDocumentById = async (
  documentId: string
): Promise<DocumentResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/documents/${documentId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { success: true, data: data.document };
  } catch (error: any) {
    console.error("Error fetching document:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Update document permissions
 * @param documentId - Document ID
 * @param permissions - Access permissions
 * @returns API response
 */
export const updateDocumentPermissions = async (
  documentId: string,
  permissions: any
): Promise<DocumentResponse> => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/documents/${documentId}/permissions`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ permissions }),
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { success: true, data: data.document };
  } catch (error: any) {
    console.error("Error updating permissions:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Delete document
 * @param documentId - Document ID
 * @returns API response
 */
export const deleteDocument = async (
  documentId: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/documents/${documentId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return { success: true };
  } catch (error: any) {
    console.error("Error deleting document:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Get documents by category
 * @param category - Document category
 * @returns List of documents
 */
export const getDocumentsByCategory = async (
  category: DocumentCategory
): Promise<DocumentsResponse> => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/documents?category=${category}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { success: true, data: data.documents };
  } catch (error: any) {
    console.error("Error fetching documents by category:", error);
    return { success: false, error: error.message };
  }
};

