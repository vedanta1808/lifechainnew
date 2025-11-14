/**
 * Document Verification Page
 * Two roles: User and Issuer
 * - User: Upload document for verification
 * - Issuer: Upload document with cryptographic signature
 * Compare documents and show verification result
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  User,
  Building2,
  QrCode,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { uploadToIPFS, validateFile } from "@/utils/ipfs";
import { generateDocumentSignature, verifyDocumentSignature } from "@/utils/signature";

interface UploadedDocument {
  id: string;
  name: string;
  file: File;
  cid: string;
  ipfsUrl: string;
  signature?: string;
  uploadedAt: string;
  role: "user" | "issuer";
}

const DocumentVerification = () => {
  const [userDocument, setUserDocument] = useState<UploadedDocument | null>(null);
  const [issuerDocument, setIssuerDocument] = useState<UploadedDocument | null>(null);
  const [isUploadingUser, setIsUploadingUser] = useState(false);
  const [isUploadingIssuer, setIsUploadingIssuer] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    status: "verified" | "tampered" | null;
    message: string;
  } | null>(null);
  const [showUserQR, setShowUserQR] = useState(false);
  const [showIssuerQR, setShowIssuerQR] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  // Handle User document upload
  const handleUserUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error || "Invalid file");
      return;
    }

    setIsUploadingUser(true);
    try {
      // Upload to IPFS
      const uploadResult = await uploadToIPFS(file, file.name);

      const document: UploadedDocument = {
        id: Date.now().toString(),
        name: file.name,
        file,
        cid: uploadResult.cid,
        ipfsUrl: uploadResult.ipfsUrl,
        uploadedAt: new Date().toISOString(),
        role: "user",
      };

      setUserDocument(document);
      toast.success("User document uploaded successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to upload document");
    } finally {
      setIsUploadingUser(false);
    }
  };

  // Handle Issuer document upload with signature
  const handleIssuerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error || "Invalid file");
      return;
    }

    setIsUploadingIssuer(true);
    try {
      // Upload to IPFS
      const uploadResult = await uploadToIPFS(file, file.name);

      // Generate cryptographic signature (demo signature)
      const signature = await generateDocumentSignature(file, uploadResult.cid);

      const document: UploadedDocument = {
        id: Date.now().toString(),
        name: file.name,
        file,
        cid: uploadResult.cid,
        ipfsUrl: uploadResult.ipfsUrl,
        signature,
        uploadedAt: new Date().toISOString(),
        role: "issuer",
      };

      setIssuerDocument(document);
      toast.success("Issuer document uploaded with signature!");
    } catch (error: any) {
      toast.error(error.message || "Failed to upload document");
    } finally {
      setIsUploadingIssuer(false);
    }
  };

  // Compare documents and verify
  const handleVerify = async () => {
    if (!userDocument || !issuerDocument) {
      toast.error("Please upload both User and Issuer documents");
      return;
    }

    setIsVerifying(true);
    try {
      // Compare document hashes (CIDs)
      const documentsMatch = userDocument.cid === issuerDocument.cid;

      // Verify signature if issuer document has one
      let signatureValid = true;
      if (issuerDocument.signature) {
        signatureValid = await verifyDocumentSignature(
          issuerDocument.file,
          issuerDocument.cid,
          issuerDocument.signature
        );
      }

      // Determine verification result
      if (documentsMatch && signatureValid) {
        setVerificationResult({
          status: "verified",
          message: "Documents match and signature is valid. Document is VERIFIED.",
        });
        toast.success("Document verified successfully!");
      } else {
        setVerificationResult({
          status: "tampered",
          message: documentsMatch
            ? "Documents match but signature is invalid."
            : "Documents do not match. Document may be TAMPERED.",
        });
        toast.error("Document verification failed!");
      }
    } catch (error: any) {
      toast.error(error.message || "Verification failed");
      setVerificationResult({
        status: "tampered",
        message: "Error during verification. Document may be TAMPERED.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // Generate verification URL for QR code
  const generateVerificationUrl = (document: UploadedDocument): string => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/verification?doc=${document.id}&cid=${document.cid}&role=${document.role}`;
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />

      <div className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-8 animate-fade-in">
            <Shield className="h-16 w-16 text-primary mx-auto mb-4 animate-glow-pulse" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
              Document Verification
            </h1>
            <p className="text-xl text-foreground/80">
              Upload documents as User or Issuer and verify authenticity
            </p>
          </div>

          <Tabs defaultValue="user" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="user">
                <User className="h-4 w-4 mr-2" />
                User
              </TabsTrigger>
              <TabsTrigger value="issuer">
                <Building2 className="h-4 w-4 mr-2" />
                Issuer
              </TabsTrigger>
            </TabsList>

            <div className="grid md:grid-cols-2 gap-6">
              {/* User Document Upload */}
              <Card className="bg-card border-primary/30 animate-slide-up">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    <CardTitle>User Document</CardTitle>
                  </div>
                  <CardDescription>
                    Upload document for verification
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!userDocument ? (
                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                        <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <Label htmlFor="user-upload" className="cursor-pointer">
                          <span className="text-primary hover:underline">
                            Click to upload
                          </span>
                          <span className="text-muted-foreground">
                            {" "}or drag and drop
                          </span>
                        </Label>
                        <Input
                          id="user-upload"
                          type="file"
                          className="hidden"
                          onChange={handleUserUpload}
                          disabled={isUploadingUser}
                        />
                      </div>
                      {isUploadingUser && (
                        <div className="flex items-center justify-center gap-2 text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Uploading to IPFS...</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-background border border-border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-5 w-5 text-primary" />
                          <span className="font-medium text-card-foreground">
                            {userDocument.name}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p>CID: {userDocument.cid.slice(0, 20)}...</p>
                          <p>
                            Uploaded:{" "}
                            {new Date(userDocument.uploadedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => setShowUserQR(true)}
                          variant="outline"
                          className="flex-1 border-primary/50 hover:border-primary"
                        >
                          <QrCode className="h-4 w-4 mr-2" />
                          View QR Code
                        </Button>
                        <Button
                          onClick={() => setUserDocument(null)}
                          variant="outline"
                          className="border-primary/50 hover:border-primary"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Issuer Document Upload */}
              <Card className="bg-card border-primary/30 animate-slide-up">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    <CardTitle>Issuer Document</CardTitle>
                  </div>
                  <CardDescription>
                    Upload document with cryptographic signature
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!issuerDocument ? (
                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                        <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <Label htmlFor="issuer-upload" className="cursor-pointer">
                          <span className="text-primary hover:underline">
                            Click to upload
                          </span>
                          <span className="text-muted-foreground">
                            {" "}or drag and drop
                          </span>
                        </Label>
                        <Input
                          id="issuer-upload"
                          type="file"
                          className="hidden"
                          onChange={handleIssuerUpload}
                          disabled={isUploadingIssuer}
                        />
                      </div>
                      {isUploadingIssuer && (
                        <div className="flex items-center justify-center gap-2 text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Uploading and signing...</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-background border border-border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-5 w-5 text-primary" />
                          <span className="font-medium text-card-foreground">
                            {issuerDocument.name}
                          </span>
                          <Badge className="ml-auto bg-green-500/20 text-green-400 border-green-500/30">
                            Signed
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p>CID: {issuerDocument.cid.slice(0, 20)}...</p>
                          <p>
                            Signature:{" "}
                            {issuerDocument.signature?.slice(0, 20)}...
                          </p>
                          <p>
                            Uploaded:{" "}
                            {new Date(issuerDocument.uploadedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => setShowIssuerQR(true)}
                          variant="outline"
                          className="flex-1 border-primary/50 hover:border-primary"
                        >
                          <QrCode className="h-4 w-4 mr-2" />
                          View QR Code
                        </Button>
                        <Button
                          onClick={() => setIssuerDocument(null)}
                          variant="outline"
                          className="border-primary/50 hover:border-primary"
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Verification Button and Result */}
            <Card className="mt-6 bg-card border-primary/30 animate-slide-up">
              <CardHeader>
                <CardTitle>Verification Result</CardTitle>
                <CardDescription>
                  Compare documents and verify authenticity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={handleVerify}
                  disabled={!userDocument || !issuerDocument || isVerifying}
                  className="w-full bg-gradient-primary hover:shadow-glow-cyan"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Shield className="h-4 w-4 mr-2" />
                      Verify Documents
                    </>
                  )}
                </Button>

                {verificationResult && (
                  <div
                    className={`p-6 rounded-lg border-2 ${
                      verificationResult.status === "verified"
                        ? "bg-green-500/10 border-green-500/30"
                        : "bg-red-500/10 border-red-500/30"
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {verificationResult.status === "verified" ? (
                        <>
                          <CheckCircle className="h-8 w-8 text-green-400" />
                          <h3 className="text-2xl font-bold text-green-400">
                            VERIFIED
                          </h3>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-8 w-8 text-red-400" />
                          <h3 className="text-2xl font-bold text-red-400">
                            TAMPERED
                          </h3>
                        </>
                      )}
                    </div>
                    <p className="text-card-foreground">
                      {verificationResult.message}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </Tabs>
        </div>
      </div>

      {/* QR Code Modals */}
      {userDocument && (
        <Dialog open={showUserQR} onOpenChange={setShowUserQR}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>User Document QR Code</DialogTitle>
              <DialogDescription>
                Scan to view this document
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white rounded-lg">
                <QRCodeSVG
                  value={generateVerificationUrl(userDocument)}
                  size={256}
                  level="H"
                />
              </div>
              <div className="w-full">
                <Label>Verification Link</Label>
                <Input
                  value={generateVerificationUrl(userDocument)}
                  readOnly
                  className="mt-2 font-mono text-xs"
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {issuerDocument && (
        <Dialog open={showIssuerQR} onOpenChange={setShowIssuerQR}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Issuer Document QR Code</DialogTitle>
              <DialogDescription>
                Scan to view this signed document
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white rounded-lg">
                <QRCodeSVG
                  value={generateVerificationUrl(issuerDocument)}
                  size={256}
                  level="H"
                />
              </div>
              <div className="w-full">
                <Label>Verification Link</Label>
                <Input
                  value={generateVerificationUrl(issuerDocument)}
                  readOnly
                  className="mt-2 font-mono text-xs"
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default DocumentVerification;

