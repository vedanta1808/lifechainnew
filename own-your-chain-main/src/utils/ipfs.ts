/**
 * IPFS Upload Utility
 * Handles document uploads to IPFS using web3.storage or Pinata
 * Note: Configure your API keys in environment variables
 */

// Configuration - In production, use environment variables
const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY || "";
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY || "";
const WEB3_STORAGE_TOKEN = import.meta.env.VITE_WEB3_STORAGE_TOKEN || "";

export interface IPFSUploadResult {
  cid: string;
  url: string;
  ipfsUrl: string;
}

/**
 * Upload file to IPFS using Pinata
 * @param file - File to upload
 * @param fileName - Optional custom file name
 * @returns IPFS hash (CID) and URLs
 */
export const uploadToPinata = async (
  file: File,
  fileName?: string
): Promise<IPFSUploadResult> => {
  try {
    if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
      throw new Error("Pinata API keys not configured. Please set VITE_PINATA_API_KEY and VITE_PINATA_SECRET_KEY");
    }

    const formData = new FormData();
    formData.append("file", file);

    const metadata = JSON.stringify({
      name: fileName || file.name,
      keyvalues: {
        uploadedAt: new Date().toISOString(),
        type: file.type,
      },
    });
    formData.append("pinataMetadata", metadata);

    const options = JSON.stringify({
      cidVersion: 0,
    });
    formData.append("pinataOptions", options);

    const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: {
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_SECRET_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to upload to Pinata");
    }

    const data = await response.json();
    const cid = data.IpfsHash;
    const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${cid}`;
    const url = `ipfs://${cid}`;

    return { cid, url, ipfsUrl };
  } catch (error: any) {
    console.error("Error uploading to Pinata:", error);
    throw new Error(error.message || "Failed to upload file to IPFS");
  }
};

/**
 * Upload file to IPFS using web3.storage
 * @param file - File to upload
 * @returns IPFS hash (CID) and URLs
 */
export const uploadToWeb3Storage = async (file: File): Promise<IPFSUploadResult> => {
  try {
    if (!WEB3_STORAGE_TOKEN) {
      throw new Error("Web3.Storage token not configured. Please set VITE_WEB3_STORAGE_TOKEN");
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("https://api.web3.storage/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${WEB3_STORAGE_TOKEN}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Failed to upload to web3.storage");
    }

    const data = await response.json();
    const cid = data.cid;
    const ipfsUrl = `https://${cid}.ipfs.w3s.link`;
    const url = `ipfs://${cid}`;

    return { cid, url, ipfsUrl };
  } catch (error: any) {
    console.error("Error uploading to web3.storage:", error);
    throw new Error(error.message || "Failed to upload file to IPFS");
  }
};

/**
 * Main upload function - tries Pinata first, falls back to web3.storage
 * @param file - File to upload
 * @param fileName - Optional custom file name
 * @returns IPFS hash (CID) and URLs
 */
export const uploadToIPFS = async (
  file: File,
  fileName?: string
): Promise<IPFSUploadResult> => {
  // Try Pinata first if keys are configured
  if (PINATA_API_KEY && PINATA_SECRET_KEY) {
    try {
      return await uploadToPinata(file, fileName);
    } catch (error) {
      console.warn("Pinata upload failed, trying web3.storage...", error);
    }
  }

  // Fallback to web3.storage
  if (WEB3_STORAGE_TOKEN) {
    return await uploadToWeb3Storage(file);
  }

  // If neither is configured, simulate upload for development
  console.warn("No IPFS provider configured. Simulating upload for development.");
  const simulatedCid = `Qm${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
  return {
    cid: simulatedCid,
    url: `ipfs://${simulatedCid}`,
    ipfsUrl: `https://ipfs.io/ipfs/${simulatedCid}`,
  };
};

/**
 * Validate file type and size
 * @param file - File to validate
 * @param maxSizeMB - Maximum file size in MB (default: 10MB)
 * @returns Validation result
 */
export const validateFile = (
  file: File,
  maxSizeMB: number = 10
): { valid: boolean; error?: string } => {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: "File type not supported. Please upload PDF, images, or DOC files.",
    };
  }

  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `File size exceeds ${maxSizeMB}MB limit.`,
    };
  }

  return { valid: true };
};

