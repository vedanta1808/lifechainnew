/**
 * QRCodeModal Component
 * Displays QR codes for single documents or multi-document dashboard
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
import { Copy, Download, Share2, Check } from "lucide-react";
import { toast } from "sonner";

interface QRCodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentId?: string;
  documentName?: string;
  documentType?: string;
  verificationUrl: string;
  isMultiDocument?: boolean;
  documentIds?: string[];
}

const QRCodeModal = ({
  open,
  onOpenChange,
  documentId,
  documentName,
  documentType,
  verificationUrl,
  isMultiDocument = false,
  documentIds = [],
}: QRCodeModalProps) => {
  const [copied, setCopied] = useState(false);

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
        // User cancelled or error occurred
        if ((error as Error).name !== "AbortError") {
          toast.error("Failed to share");
        }
      }
    } else {
      // Fallback to copy
      handleCopy();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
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
                {documentIds.length} document{documentIds.length > 1 ? "s" : ""} linked
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QRCodeModal;

