/**
 * Verify Section Component
 * Dashboard component for document verification
 * Two buttons: User and Issuer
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Upload,
  User,
  Building2,
  CheckCircle,
  XCircle,
  QrCode,
  Loader2,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { validateFile } from "@/utils/ipfs";
import { generateFileHash, saveHashToDatabase, compareHashes } from "@/utils/verification";

const VerifySection = () => {
  const [activeRole, setActiveRole] = useState<"user" | "issuer" | null>(null);
  const [userHash, setUserHash] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    status: "verified" | "tampered" | null;
    message: string;
  } | null>(null);
  const [showUserQR, setShowUserQR] = useState(false);
  const [showIssuerQR, setShowIssuerQR] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");

  // Handle User document upload
  const handleUserUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error || "Invalid file");
      return;
    }

    setIsUploading(true);
    try {
      // Generate hash
      const hash = await generateFileHash(file);
      
      // Save hash to database
      const saved = await saveHashToDatabase(hash, file.name);
      
      if (saved) {
        setUserHash(hash);
        setUploadedFileName(file.name);
        toast.success("File uploaded, hashed and saved.");
      } else {
        toast.error("Failed to save hash to database");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to upload and hash file");
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Issuer document upload and verification
  const handleIssuerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error || "Invalid file");
      return;
    }

    setIsVerifying(true);
    try {
      // Generate hash
      const hash = await generateFileHash(file);
      
      // Compare with saved hash
      const result = await compareHashes(hash);
      
      if (result.matches) {
        setVerificationResult({
          status: "verified",
          message: "Verified",
        });
        toast.success("Document verified successfully!");
      } else {
        setVerificationResult({
          status: "tampered",
          message: "Tampered",
        });
        toast.error("Document verification failed! Hashes do not match.");
      }
    } catch (error: any) {
      toast.error(error.message || "Verification failed");
      setVerificationResult({
        status: "tampered",
        message: "Tampered",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // Generate QR code value with hash
  const generateQRValue = (hash: string): string => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/verify?hash=${hash}`;
  };

  return (
    <Card className="bg-card border-primary/30 animate-slide-up">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <CardTitle>Verify</CardTitle>
        </div>
        <CardDescription>
          Upload documents as User or Issuer to verify authenticity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Role Selection Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => {
              setActiveRole("user");
              setVerificationResult(null);
            }}
            variant={activeRole === "user" ? "default" : "outline"}
            className={`h-20 ${
              activeRole === "user"
                ? "bg-gradient-primary hover:shadow-glow-cyan"
                : "border-primary/50 hover:border-primary"
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <User className="h-6 w-6" />
              <span className="font-semibold">User</span>
            </div>
          </Button>

          <Button
            onClick={() => {
              setActiveRole("issuer");
              setVerificationResult(null);
            }}
            variant={activeRole === "issuer" ? "default" : "outline"}
            className={`h-20 ${
              activeRole === "issuer"
                ? "bg-gradient-primary hover:shadow-glow-cyan"
                : "border-primary/50 hover:border-primary"
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <Building2 className="h-6 w-6" />
              <span className="font-semibold">Issuer</span>
            </div>
          </Button>
        </div>

        {/* User Upload Section */}
        {activeRole === "user" && (
          <div className="space-y-4 p-4 bg-background border border-border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <User className="h-4 w-4 text-primary" />
              <Label className="font-semibold">Upload Document as User</Label>
            </div>
            
            {!userHash ? (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <Label htmlFor="user-file-upload" className="cursor-pointer">
                    <span className="text-primary hover:underline">
                      Click to upload
                    </span>
                    <span className="text-muted-foreground">
                      {" "}PDF or Image
                    </span>
                  </Label>
                  <Input
                    id="user-file-upload"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={handleUserUpload}
                    disabled={isUploading}
                  />
                </div>
                {isUploading && (
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Uploading and hashing...</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <span className="font-medium text-card-foreground">
                      {uploadedFileName}
                    </span>
                    <Badge className="ml-auto bg-green-500/20 text-green-400 border-green-500/30">
                      Saved
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Hash: <code className="text-xs">{userHash}</code>
                  </p>
                  <p className="text-sm text-green-400 font-medium">
                    ✓ File uploaded, hashed and saved.
                  </p>
                </div>
                <Button
                  onClick={() => setShowUserQR(true)}
                  className="w-full bg-gradient-primary hover:shadow-glow-cyan"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  Generate QR Code
                </Button>
                <Button
                  onClick={() => {
                    setUserHash(null);
                    setUploadedFileName("");
                  }}
                  variant="outline"
                  className="w-full border-primary/50"
                >
                  Upload Another File
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Issuer Upload Section */}
        {activeRole === "issuer" && (
          <div className="space-y-4 p-4 bg-background border border-border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="h-4 w-4 text-primary" />
              <Label className="font-semibold">Upload Document as Issuer</Label>
            </div>

            <div className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <Label htmlFor="issuer-file-upload" className="cursor-pointer">
                  <span className="text-primary hover:underline">
                    Click to upload
                  </span>
                  <span className="text-muted-foreground">
                    {" "}Same document to verify
                  </span>
                </Label>
                <Input
                  id="issuer-file-upload"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={handleIssuerUpload}
                  disabled={isVerifying}
                />
              </div>
              {isVerifying && (
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Hashing and comparing...</span>
                </div>
              )}

              {/* Verification Result */}
              {verificationResult && (
                <div
                  className={`p-6 rounded-lg border-2 ${
                    verificationResult.status === "verified"
                      ? "bg-green-500/10 border-green-500/30"
                      : "bg-red-500/10 border-red-500/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {verificationResult.status === "verified" ? (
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
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>

      {/* User QR Code Dialog */}
      {userHash && (
        <Dialog open={showUserQR} onOpenChange={setShowUserQR}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Document Hash QR Code</DialogTitle>
              <DialogDescription>
                Scan this QR code to verify the document hash
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white rounded-lg">
                <QRCodeSVG
                  value={generateQRValue(userHash)}
                  size={256}
                  level="H"
                  includeMargin={true}
                />
              </div>
              <div className="w-full space-y-2">
                <Label>Hash Value (in QR Code)</Label>
                <Input
                  value={userHash}
                  readOnly
                  className="font-mono text-xs"
                />
                <p className="text-xs text-muted-foreground">
                  This QR code contains the document hash for verification
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};

export default VerifySection;

