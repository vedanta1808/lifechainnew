/**
 * Wallet Connection Utility
 * Handles MetaMask wallet detection and connection using ethers.js
 */

import { ethers } from "ethers";

// Check if MetaMask is installed
export const isMetaMaskInstalled = (): boolean => {
  return typeof window !== "undefined" && typeof (window as any).ethereum !== "undefined";
};

// Request account access from MetaMask
export const connectWallet = async (): Promise<{
  address: string;
  provider: ethers.BrowserProvider;
  signer: ethers.JsonRpcSigner;
} | null> => {
  try {
    if (!isMetaMaskInstalled()) {
      throw new Error("MetaMask is not installed. Please install MetaMask to continue.");
    }

    // Request account access
    const provider = new ethers.BrowserProvider((window as any).ethereum);
    await provider.send("eth_requestAccounts", []);
    
    // Get signer
    const signer = await provider.getSigner();
    const address = await signer.getAddress();

    return {
      address,
      provider,
      signer,
    };
  } catch (error: any) {
    console.error("Error connecting wallet:", error);
    throw new Error(error.message || "Failed to connect wallet");
  }
};

// Get current connected account
export const getCurrentAccount = async (): Promise<string | null> => {
  try {
    if (!isMetaMaskInstalled()) {
      return null;
    }

    const provider = new ethers.BrowserProvider((window as any).ethereum);
    const accounts = await provider.send("eth_accounts", []);
    
    if (accounts.length > 0) {
      return accounts[0];
    }
    
    return null;
  } catch (error) {
    console.error("Error getting current account:", error);
    return null;
  }
};

// Listen for account changes
export const onAccountsChanged = (callback: (accounts: string[]) => void) => {
  if (!isMetaMaskInstalled()) {
    return () => {};
  }

  (window as any).ethereum.on("accountsChanged", callback);

  // Return cleanup function
  return () => {
    (window as any).ethereum.removeListener("accountsChanged", callback);
  };
};

// Get network information
export const getNetwork = async (): Promise<ethers.Network | null> => {
  try {
    if (!isMetaMaskInstalled()) {
      return null;
    }

    const provider = new ethers.BrowserProvider((window as any).ethereum);
    return await provider.getNetwork();
  } catch (error) {
    console.error("Error getting network:", error);
    return null;
  }
};

// Format address for display (e.g., 0x1234...5678)
export const formatAddress = (address: string): string => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

