/**
 * WalletConnect Component
 * Handles MetaMask wallet connection and displays wallet status
 */

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Wallet, LogOut, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import {
  connectWallet,
  isMetaMaskInstalled,
  getCurrentAccount,
  formatAddress,
  onAccountsChanged,
} from "@/utils/wallet";

interface WalletConnectProps {
  onConnect?: (address: string) => void;
  onDisconnect?: () => void;
}

const WalletConnect = ({ onConnect, onDisconnect }: WalletConnectProps) => {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Check for existing connection on mount
  useEffect(() => {
    checkConnection();
    
    // Listen for account changes
    const cleanup = onAccountsChanged((accounts) => {
      if (accounts.length > 0) {
        setAddress(accounts[0]);
        onConnect?.(accounts[0]);
      } else {
        setAddress(null);
        onDisconnect?.();
      }
    });

    return cleanup;
  }, []);

  const checkConnection = async () => {
    const account = await getCurrentAccount();
    if (account) {
      setAddress(account);
      onConnect?.(account);
    }
  };

  const handleConnect = async () => {
    if (!isMetaMaskInstalled()) {
      toast.error(
        "MetaMask is not installed. Please install MetaMask to connect your wallet.",
        {
          action: {
            label: "Install MetaMask",
            onClick: () => {
              window.open("https://metamask.io/download/", "_blank");
            },
          },
        }
      );
      return;
    }

    setIsConnecting(true);
    try {
      const result = await connectWallet();
      if (result) {
        setAddress(result.address);
        onConnect?.(result.address);
        toast.success("Wallet connected successfully!");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setAddress(null);
    onDisconnect?.();
    toast.success("Wallet disconnected");
  };

  const handleCopyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      toast.success("Address copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (address) {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyAddress}
          className="border-primary/50 hover:border-primary"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 mr-1" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 mr-1" />
              {formatAddress(address)}
            </>
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleDisconnect}
          className="border-primary/50 hover:border-primary"
        >
          <LogOut className="h-4 w-4 mr-1" />
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={handleConnect}
      disabled={isConnecting}
      className="bg-gradient-primary hover:shadow-glow-cyan transition-all"
    >
      <Wallet className="h-4 w-4 mr-2" />
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </Button>
  );
};

export default WalletConnect;

