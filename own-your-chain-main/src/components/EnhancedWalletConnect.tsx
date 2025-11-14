/**
 * Enhanced WalletConnect Component
 * Improved wallet integration with signing capabilities
 * Shows wallet address and allows signing transactions
 */

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Wallet, LogOut, Copy, Check, FileSignature, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  connectWallet,
  isMetaMaskInstalled,
  getCurrentAccount,
  formatAddress,
  onAccountsChanged,
} from "@/utils/wallet";
import { ethers } from "ethers";

interface EnhancedWalletConnectProps {
  onConnect?: (address: string, signer: ethers.JsonRpcSigner) => void;
  onDisconnect?: () => void;
  showSignButton?: boolean;
}

const EnhancedWalletConnect = ({
  onConnect,
  onDisconnect,
  showSignButton = true,
}: EnhancedWalletConnectProps) => {
  const [address, setAddress] = useState<string | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [showSignDialog, setShowSignDialog] = useState(false);
  const [messageToSign, setMessageToSign] = useState("");

  // Check for existing connection on mount
  useEffect(() => {
    checkConnection();

    // Listen for account changes
    const cleanup = onAccountsChanged((accounts) => {
      if (accounts.length > 0) {
        setAddress(accounts[0]);
        connectSigner(accounts[0]);
        onConnect?.(accounts[0], signer!);
      } else {
        setAddress(null);
        setSigner(null);
        onDisconnect?.();
      }
    });

    return cleanup;
  }, []);

  const checkConnection = async () => {
    const account = await getCurrentAccount();
    if (account) {
      setAddress(account);
      await connectSigner(account);
    }
  };

  const connectSigner = async (address: string) => {
    try {
      if (!isMetaMaskInstalled()) return;

      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const newSigner = await provider.getSigner();
      setSigner(newSigner);
    } catch (error) {
      console.error("Error connecting signer:", error);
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
        setSigner(result.signer);
        onConnect?.(result.address, result.signer);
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
    setSigner(null);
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

  const handleSignMessage = async () => {
    if (!signer || !messageToSign.trim()) {
      toast.error("Please enter a message to sign");
      return;
    }

    setIsSigning(true);
    try {
      // Sign the message
      const signature = await signer.signMessage(messageToSign);
      
      toast.success("Message signed successfully!");
      
      // Show signature in dialog
      setShowSignDialog(true);
      
      // In production, you would send this signature to your backend
      console.log("Signature:", signature);
      console.log("Message:", messageToSign);
      
      // Store signature (in production, send to backend)
      if (address) {
        const signatures = JSON.parse(
          localStorage.getItem(`signatures_${address}`) || "[]"
        );
        signatures.push({
          message: messageToSign,
          signature,
          timestamp: new Date().toISOString(),
        });
        localStorage.setItem(
          `signatures_${address}`,
          JSON.stringify(signatures)
        );
      }
    } catch (error: any) {
      console.error("Signing error:", error);
      if (error.code === 4001) {
        toast.error("User rejected the signing request");
      } else {
        toast.error(error.message || "Failed to sign message");
      }
    } finally {
      setIsSigning(false);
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
        
        {showSignButton && signer && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setMessageToSign("");
              setShowSignDialog(true);
            }}
            className="border-primary/50 hover:border-primary"
          >
            <FileSignature className="h-4 w-4 mr-1" />
            Sign
          </Button>
        )}
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleDisconnect}
          className="border-primary/50 hover:border-primary"
        >
          <LogOut className="h-4 w-4 mr-1" />
          Disconnect
        </Button>

        {/* Sign Message Dialog */}
        <Dialog open={showSignDialog} onOpenChange={setShowSignDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Sign Message</DialogTitle>
              <DialogDescription>
                Sign a message with your wallet to verify ownership
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Message to Sign</label>
                <textarea
                  className="w-full p-2 border border-border rounded-lg bg-background text-card-foreground"
                  rows={4}
                  placeholder="Enter message to sign..."
                  value={messageToSign}
                  onChange={(e) => setMessageToSign(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSignMessage}
                  disabled={isSigning || !messageToSign.trim()}
                  className="flex-1 bg-gradient-primary hover:shadow-glow-cyan"
                >
                  {isSigning ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Signing...
                    </>
                  ) : (
                    <>
                      <FileSignature className="h-4 w-4 mr-2" />
                      Sign Message
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowSignDialog(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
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

export default EnhancedWalletConnect;

