/**
 * DocumentUpload Component
 * Handles document upload with drag-and-drop, IPFS upload, and AI detection
 */

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, FileText, X, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { uploadToIPFS, validateFile } from "@/utils/ipfs";
import { detectDocumentType } from "@/utils/documentDetection";

interface DocumentUploadProps {
  onUploadComplete: (document: {
    id: string;
    name: string;
    type: string;
    documentType: string;
    cid: string;
    ipfsUrl: string;
    uploadedAt: string;
    verified: boolean;
  }) => void;
}

const DocumentUpload = ({ onUploadComplete }: DocumentUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    // Validate file
    const validation = validateFile(file);
    if (!validation.valid) {
      toast.error(validation.error || "Invalid file");
      return;
    }

    setIsUploading(true);
    setIsDetecting(true);

    try {
      // Detect document type using AI
      const detectionResult = await detectDocumentType(file);
      setIsDetecting(false);

      toast.info(`Detected: ${detectionResult.type} (${detectionResult.confidence}% confidence)`);

      // Upload to IPFS
      const uploadResult = await uploadToIPFS(file, file.name);

      // Create document object
      const document = {
        id: Date.now().toString(),
        name: file.name,
        type: file.type,
        documentType: detectionResult.type,
        cid: uploadResult.cid,
        ipfsUrl: uploadResult.ipfsUrl,
        uploadedAt: new Date().toISOString(),
        verified: false,
      };

      // Save to localStorage (in production, save to backend)
      const existingDocs = JSON.parse(
        localStorage.getItem("documents") || "[]"
      );
      existingDocs.push(document);
      localStorage.setItem("documents", JSON.stringify(existingDocs));

      onUploadComplete(document);
      toast.success("Document uploaded to IPFS successfully!");

      // Simulate verification after 2 seconds
      setTimeout(() => {
        document.verified = true;
        const updatedDocs = JSON.parse(
          localStorage.getItem("documents") || "[]"
        );
        const index = updatedDocs.findIndex((d: any) => d.id === document.id);
        if (index !== -1) {
          updatedDocs[index].verified = true;
          localStorage.setItem("documents", JSON.stringify(updatedDocs));
        }
        toast.success("Document verified on blockchain!");
      }, 2000);
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error.message || "Failed to upload document");
    } finally {
      setIsUploading(false);
      setIsDetecting(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-all duration-200
          ${
            isDragging
              ? "border-primary bg-primary/10"
              : "border-border hover:border-primary/50"
          }
          ${isUploading ? "opacity-50 pointer-events-none" : ""}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx"
          onChange={handleFileInput}
          className="hidden"
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <div className="space-y-2">
              <p className="text-card-foreground font-medium">
                {isDetecting ? "Detecting document type..." : "Uploading to IPFS..."}
              </p>
              <p className="text-sm text-muted-foreground">
                Please wait while we process your document
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-primary/10 rounded-full">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            <div className="space-y-2">
              <p className="text-card-foreground font-medium">
                Click to upload or drag and drop
              </p>
              <p className="text-sm text-muted-foreground">
                PDF, Images, or DOC files (max 10MB)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentUpload;

