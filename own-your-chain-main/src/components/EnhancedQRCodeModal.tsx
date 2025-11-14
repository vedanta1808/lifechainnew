/**
 * Enhanced QRCodeModal Component
 * Displays QR codes with access control buttons:
 * - "Can be accessed" - Shows what information is accessible
 * - "Edit what can be shown" - Allows editing access permissions
 */

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Copy,
  Download,
  Share2,
  Check,
  Eye,
  Edit,
  Shield,
} from "lucide-react";
import { toast } from "sonner";

interface AccessPermission {
  showFullDocument: boolean;
  showMetadata: boolean;
  showVerification: boolean;
  showOwnerInfo: boolean;
  customMessage?: string;
}

interface EnhancedQRCodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentId?: string;
  documentName?: string;
  documentType?: string;
  verificationUrl: string;
  isMultiDocument?: boolean;
  documentIds?: string[];
}

const EnhancedQRCodeModal = ({
  open,
  onOpenChange,
  documentId,
  documentName,
  documentType,
  verificationUrl,
  isMultiDocument = false,
  documentIds = [],
}: EnhancedQRCodeModalProps) => {
  const [copied, setCopied] = useState(false);
  const [showAccessControl, setShowAccessControl] = useState(false);
  const [showEditPermissions, setShowEditPermissions] = useState(false);
  const [permissions, setPermissions] = useState<AccessPermission>({
    showFullDocument: true,
    showMetadata: true,
    showVerification: true,
    showOwnerInfo: false,
    customMessage: "",
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopied(true);
    toast.success("QR code link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const svg = document.querySelector("svg");
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();

      canvas.width = 256;
      canvas.height = 256;

      img.onload = () => {
        ctx?.drawImage(img, 0, 0);
        const url = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.download = `${documentName || "qr-code"}.png`;
        link.href = url;
        link.click();
        toast.success("QR code downloaded!");
      };

      img.src = "data:image/svg+xml;base64," + btoa(svgData);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: documentName || "Document Verification",
          text: `Verify this ${documentType || "document"} on LifeChain`,
          url: verificationUrl,
        });
        toast.success("Shared successfully!");
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          toast.error("Failed to share");
        }
      }
    } else {
      handleCopy();
    }
  };

  const handleSavePermissions = () => {
    // Save permissions to localStorage or backend
    if (documentId) {
      const existingDocs = JSON.parse(
        localStorage.getItem("documents") || "[]"
      );
      const docIndex = existingDocs.findIndex(
        (d: any) => d.id === documentId
      );
      if (docIndex !== -1) {
        existingDocs[docIndex].permissions = permissions;
        localStorage.setItem("documents", JSON.stringify(existingDocs));
      }
    }
    toast.success("Access permissions updated!");
    setShowEditPermissions(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isMultiDocument
              ? "Multi-Document QR Code"
              : `${documentType || "Document"} QR Code`}
          </DialogTitle>
          <DialogDescription>
            {isMultiDocument
              ? "Scan this QR code to view all your linked documents"
              : `Scan this QR code to verify ${documentName || "this document"}`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-4">
          {/* QR Code Display */}
          <div className="p-4 bg-white rounded-lg flex items-center justify-center">
            <QRCodeSVG
              value={verificationUrl}
              size={256}
              level="H"
              includeMargin={true}
            />
          </div>

          {/* Verification URL */}
          <div className="w-full space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Verification Link
            </label>
            <div className="flex gap-2">
              <Input
                value={verificationUrl}
                readOnly
                className="bg-background border-border"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopy}
                className="border-primary/50 hover:border-primary"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-primary" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Access Control Buttons */}
          {!isMultiDocument && (
            <div className="w-full space-y-3 pt-2 border-t border-border">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAccessControl(!showAccessControl)}
                  className="flex-1 border-primary/50 hover:border-primary"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Can be accessed
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowEditPermissions(!showEditPermissions)}
                  className="flex-1 border-primary/50 hover:border-primary"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit what can be shown
                </Button>
              </div>

              {/* Access Control Panel */}
              {showAccessControl && (
                <div className="p-4 bg-muted rounded-lg space-y-2">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield className="h-4 w-4 text-primary" />
                    <span className="font-medium text-card-foreground">
                      Current Access Permissions
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Full Document:
                      </span>
                      <span
                        className={
                          permissions.showFullDocument
                            ? "text-green-400"
                            : "text-red-400"
                        }
                      >
                        {permissions.showFullDocument ? "Visible" : "Hidden"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Metadata:</span>
                      <span
                        className={
                          permissions.showMetadata
                            ? "text-green-400"
                            : "text-red-400"
                        }
                      >
                        {permissions.showMetadata ? "Visible" : "Hidden"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Verification Status:
                      </span>
                      <span
                        className={
                          permissions.showVerification
                            ? "text-green-400"
                            : "text-red-400"
                        }
                      >
                        {permissions.showVerification ? "Visible" : "Hidden"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Owner Information:
                      </span>
                      <span
                        className={
                          permissions.showOwnerInfo
                            ? "text-green-400"
                            : "text-red-400"
                        }
                      >
                        {permissions.showOwnerInfo ? "Visible" : "Hidden"}
                      </span>
                    </div>
                    {permissions.customMessage && (
                      <div className="pt-2 border-t border-border">
                        <span className="text-muted-foreground">
                          Custom Message:
                        </span>
                        <p className="text-card-foreground mt-1">
                          {permissions.customMessage}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Edit Permissions Panel */}
              {showEditPermissions && (
                <div className="p-4 bg-muted rounded-lg space-y-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Edit className="h-4 w-4 text-primary" />
                    <span className="font-medium text-card-foreground">
                      Edit Access Permissions
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="show-full">Show Full Document</Label>
                      <Switch
                        id="show-full"
                        checked={permissions.showFullDocument}
                        onCheckedChange={(checked) =>
                          setPermissions({
                            ...permissions,
                            showFullDocument: checked,
                          })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="show-metadata">Show Metadata</Label>
                      <Switch
                        id="show-metadata"
                        checked={permissions.showMetadata}
                        onCheckedChange={(checked) =>
                          setPermissions({
                            ...permissions,
                            showMetadata: checked,
                          })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="show-verification">
                        Show Verification Status
                      </Label>
                      <Switch
                        id="show-verification"
                        checked={permissions.showVerification}
                        onCheckedChange={(checked) =>
                          setPermissions({
                            ...permissions,
                            showVerification: checked,
                          })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="show-owner">Show Owner Information</Label>
                      <Switch
                        id="show-owner"
                        checked={permissions.showOwnerInfo}
                        onCheckedChange={(checked) =>
                          setPermissions({
                            ...permissions,
                            showOwnerInfo: checked,
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="custom-message">
                        Custom Message (Optional)
                      </Label>
                      <Input
                        id="custom-message"
                        placeholder="Add a custom message for viewers"
                        value={permissions.customMessage || ""}
                        onChange={(e) =>
                          setPermissions({
                            ...permissions,
                            customMessage: e.target.value,
                          })
                        }
                        className="bg-background border-border"
                      />
                    </div>

                    <Button
                      onClick={handleSavePermissions}
                      className="w-full bg-gradient-primary hover:shadow-glow-cyan"
                    >
                      Save Permissions
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 w-full">
            <Button
              variant="outline"
              onClick={handleDownload}
              className="flex-1 border-primary/50 hover:border-primary"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button
              variant="outline"
              onClick={handleShare}
              className="flex-1 border-primary/50 hover:border-primary"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>

          {/* Document Info */}
          {!isMultiDocument && documentName && (
            <div className="w-full p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium text-card-foreground">
                {documentName}
              </p>
              {documentType && (
                <p className="text-xs text-muted-foreground mt-1">
                  Type: {documentType}
                </p>
              )}
            </div>
          )}

          {isMultiDocument && documentIds.length > 0 && (
            <div className="w-full p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium text-card-foreground">
                {documentIds.length} document{documentIds.length > 1 ? "s" : ""}{" "}
                linked
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedQRCodeModal;

