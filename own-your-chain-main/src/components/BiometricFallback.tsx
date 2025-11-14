/**
 * BiometricFallback Component
 * Shows fallback options when biometric authentication fails
 * Prompts user to sign up manually and connect MetaMask wallet
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Wallet, Mail, User, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import WalletConnect from "./WalletConnect";
import { connectWallet } from "@/utils/wallet";

interface BiometricFallbackProps {
  onSuccess: (data: {
    email: string;
    username: string;
    walletAddress: string;
  }) => void;
  onCancel?: () => void;
}

const BiometricFallback = ({ onSuccess, onCancel }: BiometricFallbackProps) => {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const handleWalletConnect = async (address: string) => {
    setWalletAddress(address);
    toast.success("Wallet connected successfully!");
  };

  const handleSignUp = async () => {
    if (!email || !username) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!walletAddress) {
      toast.error("Please connect your MetaMask wallet");
      return;
    }

    // Save user data
    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("userEmail", email);
    localStorage.setItem("username", username);
    localStorage.setItem("walletAddress", walletAddress);
    localStorage.setItem("authMethod", "wallet");

    toast.success("Account created successfully!");
    onSuccess({ email, username, walletAddress });
  };

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    try {
      const result = await connectWallet();
      if (result) {
        setWalletAddress(result.address);
        handleWalletConnect(result.address);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Card className="bg-card border-primary/30">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-yellow-500" />
          <CardTitle>Biometric Authentication Failed</CardTitle>
        </div>
        <CardDescription>
          Sign up manually and connect your MetaMask wallet to continue
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Your biometric authentication was not successful. Please create an
            account using your email and connect your MetaMask wallet for
            secure access.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <Label htmlFor="fallback-username">Username</Label>
          <Input
            id="fallback-username"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="bg-background border-border focus:border-primary"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="fallback-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="fallback-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 bg-background border-border focus:border-primary"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>MetaMask Wallet</Label>
          {walletAddress ? (
            <div className="p-3 bg-background border border-border rounded-lg">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-primary" />
                <span className="text-sm font-mono text-card-foreground">
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </span>
                <span className="ml-auto text-xs text-green-400">Connected</span>
              </div>
            </div>
          ) : (
            <Button
              onClick={handleConnectWallet}
              disabled={isConnecting}
              className="w-full bg-gradient-primary hover:shadow-glow-cyan"
            >
              <Wallet className="h-4 w-4 mr-2" />
              {isConnecting ? "Connecting..." : "Connect MetaMask Wallet"}
            </Button>
          )}
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            onClick={handleSignUp}
            disabled={!email || !username || !walletAddress}
            className="flex-1 bg-gradient-primary hover:shadow-glow-cyan"
          >
            Sign Up & Continue
          </Button>
          {onCancel && (
            <Button
              onClick={onCancel}
              variant="outline"
              className="border-primary/50"
            >
              Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default BiometricFallback;

