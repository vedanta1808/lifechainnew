/**
 * Verify Hash Page
 * Accessed via QR code scan
 * Verifies hash from URL parameter
 */

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { compareHashes } from "@/utils/verification";

const VerifyHash = () => {
  const [searchParams] = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const [verificationResult, setVerificationResult] = useState<{
    verified: boolean;
    message: string;
    hash?: string;
  } | null>(null);

  useEffect(() => {
    const hash = searchParams.get("hash");
    
    if (!hash) {
      setVerificationResult({
        verified: false,
        message: "No hash provided in URL",
      });
      setIsVerifying(false);
      return;
    }

    verifyHash(hash);
  }, [searchParams]);

  const verifyHash = async (hash: string) => {
    try {
      const result = await compareHashes(hash);
      
      setVerificationResult({
        verified: result.matches,
        message: result.matches ? "Verified" : "Tampered",
        hash,
      });
      
      if (result.matches) {
        toast.success("Hash verified successfully!");
      } else {
        toast.error("Hash verification failed!");
      }
    } catch (error: any) {
      setVerificationResult({
        verified: false,
        message: error.message || "Verification failed",
        hash,
      });
      toast.error(error.message || "Verification failed");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />

      <div className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-card border-primary/30 animate-fade-in">
            <CardHeader className="text-center">
              <Shield className="h-16 w-16 text-primary mx-auto mb-4 animate-glow-pulse" />
              <CardTitle className="text-2xl text-card-foreground">
                Hash Verification
              </CardTitle>
              <CardDescription>
                Verifying document hash from QR code
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isVerifying ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                  <p className="text-muted-foreground">Verifying hash...</p>
                </div>
              ) : verificationResult ? (
                <div className="space-y-4">
                  <div
                    className={`p-6 rounded-lg border-2 ${
                      verificationResult.verified
                        ? "bg-green-500/10 border-green-500/30"
                        : "bg-red-500/10 border-red-500/30"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {verificationResult.verified ? (
                        <>
                          <CheckCircle className="h-8 w-8 text-green-400" />
                          <h3 className="text-2xl font-bold text-green-400">
                            {verificationResult.message}
                          </h3>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-8 w-8 text-red-400" />
                          <h3 className="text-2xl font-bold text-red-400">
                            {verificationResult.message}
                          </h3>
                        </>
                      )}
                    </div>
                    {verificationResult.hash && (
                      <div className="mt-4 p-3 bg-background rounded border border-border">
                        <p className="text-sm text-muted-foreground mb-1">Hash:</p>
                        <code className="text-xs text-card-foreground break-all">
                          {verificationResult.hash}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No verification data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VerifyHash;

