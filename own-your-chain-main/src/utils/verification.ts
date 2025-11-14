/**
 * Verification Utilities
 * Handles file hashing, hash storage, and comparison
 */

/**
 * Generate SHA-256 hash of a file
 * @param file - File to hash
 * @returns Hash string (hex)
 */
export const generateFileHash = async (file: File): Promise<string> => {
  try {
    // Read file as ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Generate SHA-256 hash
    const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
    
    // Convert to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    
    return hashHex;
  } catch (error) {
    console.error("Error generating hash:", error);
    throw new Error("Failed to generate file hash");
  }
};

/**
 * Save hash to database (localStorage for demo, replace with API call in production)
 * @param hash - Hash value to save
 * @param fileName - Original file name
 * @returns True if saved successfully
 */
export const saveHashToDatabase = async (
  hash: string,
  fileName: string
): Promise<boolean> => {
  try {
    // In production, make API call to backend
    // const response = await fetch('/api/hashes', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ hash, fileName }),
    // });
    // return response.ok;

    // For demo, save to localStorage
    const hashData = {
      hash,
      fileName,
      createdAt: new Date().toISOString(),
    };

    // Store in localStorage
    localStorage.setItem("userDocumentHash", JSON.stringify(hashData));
    
    return true;
  } catch (error) {
    console.error("Error saving hash:", error);
    return false;
  }
};

/**
 * Compare hash with saved hash
 * @param hash - Hash to compare
 * @returns Comparison result
 */
export const compareHashes = async (hash: string): Promise<{
  matches: boolean;
  savedHash?: string;
}> => {
  try {
    // In production, fetch from backend API
    // const response = await fetch(`/api/hashes/compare?hash=${hash}`);
    // const data = await response.json();
    // return { matches: data.matches, savedHash: data.savedHash };

    // For demo, get from localStorage
    const savedData = localStorage.getItem("userDocumentHash");
    
    if (!savedData) {
      throw new Error("No saved hash found. Please upload as User first.");
    }

    const { hash: savedHash } = JSON.parse(savedData);
    
    return {
      matches: hash === savedHash,
      savedHash,
    };
  } catch (error: any) {
    console.error("Error comparing hashes:", error);
    throw new Error(error.message || "Failed to compare hashes");
  }
};

/**
 * Get saved hash from database
 * @returns Saved hash data or null
 */
export const getSavedHash = async (): Promise<{
  hash: string;
  fileName: string;
  createdAt: string;
} | null> => {
  try {
    // In production, fetch from backend API
    // const response = await fetch('/api/hashes');
    // const data = await response.json();
    // return data;

    // For demo, get from localStorage
    const savedData = localStorage.getItem("userDocumentHash");
    
    if (!savedData) {
      return null;
    }

    return JSON.parse(savedData);
  } catch (error) {
    console.error("Error getting saved hash:", error);
    return null;
  }
};

