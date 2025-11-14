/**
 * Verification Page
 * Handles verification of documents via QR code links
 * Supports single document and multi-document verification
 */

import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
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
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, XCircle, QrCode, FileText } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";

interface Document {
  id: string;
  name: string;
  type: string;
  documentType: string;
  cid: string;
  ipfsUrl: string;
  uploadedAt: string;
  verified: boolean;
}

const Verification = () => {
  const [searchParams] = useSearchParams();
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationResult, setVerificationResult] = useState<{
    status: "verified" | "invalid" | null;
    documents?: Document[];
    details?: {
      documentName: string;
      issuer: string;
      issuedDate: string;
      blockchainHash: string;
    };
  }>({ status: null });

  // Check URL parameters for document verification
  useEffect(() => {
    const docId = searchParams.get("doc");
    const docIds = searchParams.get("docs");
    const cid = searchParams.get("cid");

    if (docId || docIds) {
      // Load documents from localStorage (in production, fetch from blockchain/IPFS)
      const storedDocs = localStorage.getItem("documents");
      if (storedDocs) {
        try {
          const allDocs: Document[] = JSON.parse(storedDocs);
          
          if (docIds) {
            // Multi-document verification
            const ids = docIds.split(",");
            const matchingDocs = allDocs.filter((doc) => ids.includes(doc.id));
            
            if (matchingDocs.length > 0) {
              setVerificationResult({
                status: "verified",
                documents: matchingDocs,
              });
              setVerificationCode(docIds);
            } else {
              setVerificationResult({ status: "invalid" });
            }
          } else if (docId) {
            // Single document verification
            const doc = allDocs.find((d) => d.id === docId);
            
            if (doc && (!cid || doc.cid === cid)) {
              setVerificationResult({
                status: "verified",
                documents: [doc],
                details: {
                  documentName: doc.name,
                  issuer: "LifeChain",
                  issuedDate: new Date(doc.uploadedAt).toLocaleDateString(),
                  blockchainHash: doc.cid,
                },
              });
              setVerificationCode(docId);
            } else {
              setVerificationResult({ status: "invalid" });
            }
          }
        } catch (error) {
          console.error("Error parsing documents:", error);
          setVerificationResult({ status: "invalid" });
        }
      } else {
        setVerificationResult({ status: "invalid" });
      }
    }
  }, [searchParams]);

  const handleVerify = () => {
    if (!verificationCode) {
      toast.error("Please enter a verification code");
      return;
    }

    // Check if it's a document ID or CID
    const storedDocs = localStorage.getItem("documents");
    if (storedDocs) {
      try {
        const allDocs: Document[] = JSON.parse(storedDocs);
        
        // Check if code matches a document ID or CID
        const doc = allDocs.find(
          (d) => d.id === verificationCode || d.cid === verificationCode
        );

        if (doc) {
          setVerificationResult({
            status: "verified",
            documents: [doc],
            details: {
              documentName: doc.name,
              issuer: "LifeChain",
              issuedDate: new Date(doc.uploadedAt).toLocaleDateString(),
              blockchainHash: doc.cid,
            },
          });
          toast.success("Credential verified successfully!");
        } else {
          setVerificationResult({ status: "invalid" });
          toast.error("Invalid credential");
        }
      } catch (error) {
        setVerificationResult({ status: "invalid" });
        toast.error("Invalid credential");
      }
    } else {
      setVerificationResult({ status: "invalid" });
      toast.error("Invalid credential");
    }
  };

  const getDocumentTypeColor = (type: string) => {
    switch (type) {
      case "Degree":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "Marks":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "ID":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navbar />

      <div className="pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12 animate-fade-in">
            <Shield className="h-16 w-16 text-primary mx-auto mb-4 animate-glow-pulse" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
              Verify Credentials
            </h1>
            <p className="text-xl text-foreground/80">
              Instantly verify the authenticity of any LifeChain credential using
              blockchain technology
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Verification Input */}
            <Card className="bg-card border-primary/30 animate-slide-up">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5 text-primary" />
                  Enter Verification Code
                </CardTitle>
                <CardDescription>
                  Scan QR code or enter the verification code manually
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="code">Verification Code</Label>
                  <Input
                    id="code"
                    placeholder="Enter code or scan QR"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    className="bg-background border-border focus:border-primary font-mono"
                  />
                </div>
                <Button
                  onClick={handleVerify}
                  className="w-full bg-gradient-primary hover:shadow-glow-cyan transition-all"
                >
                  Verify Credential
                </Button>
              </CardContent>
            </Card>

            {/* Verification Result */}
            <Card
              className="bg-card border-primary/30 animate-slide-up"
              style={{ animationDelay: "0.1s" }}
            >
              <CardHeader>
                <CardTitle>Verification Result</CardTitle>
                <CardDescription>
                  Blockchain-validated credential status
                </CardDescription>
              </CardHeader>
              <CardContent>
                {verificationResult.status === null ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Shield className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>Enter a code to verify</p>
                  </div>
                ) : verificationResult.status === "verified" ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-primary">
                      <CheckCircle className="h-8 w-8" />
                      <div>
                        <p className="text-xl font-bold">Verified</p>
                        <p className="text-sm text-muted-foreground">
                          This credential is authentic
                        </p>
                      </div>
                    </div>

                    {/* Single Document Details */}
                    {verificationResult.details && (
                      <div className="space-y-2 pt-4 border-t border-border">
                        <div>
                          <p className="text-sm text-muted-foreground">Document</p>
                          <p className="font-medium text-card-foreground">
                            {verificationResult.details.documentName}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Issuer</p>
                          <p className="font-medium text-card-foreground">
                            {verificationResult.details.issuer}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Issued Date
                          </p>
                          <p className="font-medium text-card-foreground">
                            {verificationResult.details.issuedDate}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Blockchain Hash (CID)
                          </p>
                          <p className="font-mono text-xs text-primary break-all">
                            {verificationResult.details.blockchainHash}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Multi-Document List */}
                    {verificationResult.documents &&
                      verificationResult.documents.length > 1 && (
                        <div className="space-y-2 pt-4 border-t border-border">
                          <p className="text-sm font-medium text-card-foreground mb-2">
                            Documents ({verificationResult.documents.length})
                          </p>
                          {verificationResult.documents.map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between p-3 bg-background rounded-lg border border-border"
                            >
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-card-foreground truncate">
                                    {doc.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {new Date(doc.uploadedAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <Badge
                                className={`text-xs ${getDocumentTypeColor(
                                  doc.documentType
                                )}`}
                              >
                                {doc.documentType}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}

                    {/* Single Document in List Format */}
                    {verificationResult.documents &&
                      verificationResult.documents.length === 1 &&
                      !verificationResult.details && (
                        <div className="space-y-2 pt-4 border-t border-border">
                          <div className="p-3 bg-background rounded-lg border border-border">
                            <div className="flex items-center gap-2 mb-2">
                              <FileText className="h-4 w-4 text-primary" />
                              <p className="text-sm font-medium text-card-foreground">
                                {verificationResult.documents[0].name}
                              </p>
                              <Badge
                                className={`text-xs ml-auto ${getDocumentTypeColor(
                                  verificationResult.documents[0].documentType
                                )}`}
                              >
                                {verificationResult.documents[0].documentType}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              CID: {verificationResult.documents[0].cid}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Uploaded:{" "}
                              {new Date(
                                verificationResult.documents[0].uploadedAt
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <XCircle className="h-16 w-16 mx-auto mb-4 text-destructive" />
                    <p className="text-xl font-bold text-destructive mb-2">
                      Invalid Credential
                    </p>
                    <p className="text-muted-foreground">
                      This credential could not be verified
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div
            className="mt-8 bg-card border border-border rounded-lg p-6 animate-slide-up"
            style={{ animationDelay: "0.2s" }}
          >
            <h3 className="font-semibold mb-2 text-card-foreground">
              How Verification Works
            </h3>
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
              <li>
                The credential owner generates a QR code for their verified
                document
              </li>
              <li>You scan the QR code or enter the verification code</li>
              <li>
                LifeChain checks the blockchain/IPFS for the credential's hash
              </li>
              <li>
                If found and valid, you see the verification details instantly
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Verification;
