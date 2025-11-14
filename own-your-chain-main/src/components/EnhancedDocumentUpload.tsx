/**
 * Enhanced DocumentUpload Component
 * Supports multi-document upload with categories:
 * - Educational (Degree, Marks, Certificates)
 * - Health (Medical Records, Insurance, Prescriptions)
 * - Job (Resume, Employment Letters, Contracts)
 * - Land (Property Deeds, Land Documents)
 * - Vehicle (Registration, Insurance, Ownership)
 */

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, FileText, X, Loader2, CheckCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { uploadToIPFS, validateFile } from "@/utils/ipfs";
import { detectDocumentType } from "@/utils/documentDetection";

export type DocumentCategory =
  | "Educational"
  | "Health"
  | "Job"
  | "Land"
  | "Vehicle";

export interface Document {
  id: string;
  name: string;
  type: string;
  category: DocumentCategory;
  documentType: string;
  cid: string;
  ipfsUrl: string;
  uploadedAt: string;
  verified: boolean;
  description?: string;
}

interface EnhancedDocumentUploadProps {
  onUploadComplete: (document: Document) => void;
}

const EnhancedDocumentUpload = ({
  onUploadComplete,
}: EnhancedDocumentUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<DocumentCategory>("Educational");
  const [description, setDescription] = useState("");
  const [uploadQueue, setUploadQueue] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categoryOptions: { value: DocumentCategory; label: string }[] = [
    { value: "Educational", label: "Educational" },
    { value: "Health", label: "Health" },
    { value: "Job", label: "Job" },
    { value: "Land", label: "Land" },
    { value: "Vehicle", label: "Vehicle" },
  ];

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

      toast.info(
        `Detected: ${detectionResult.type} (${detectionResult.confidence}% confidence)`
      );

      // Upload to IPFS
      const uploadResult = await uploadToIPFS(file, file.name);

      // Create document object
      const document: Document = {
        id: Date.now().toString(),
        name: file.name,
        type: file.type,
        category: selectedCategory,
        documentType: detectionResult.type,
        cid: uploadResult.cid,
        ipfsUrl: uploadResult.ipfsUrl,
        uploadedAt: new Date().toISOString(),
        verified: false,
        description: description || undefined,
      };

      // Save to localStorage (in production, save to backend)
      const existingDocs = JSON.parse(
        localStorage.getItem("documents") || "[]"
      );
      existingDocs.push(document);
      localStorage.setItem("documents", JSON.stringify(existingDocs));

      onUploadComplete(document);
      toast.success("Document uploaded to IPFS successfully!");

      // Reset form
      setDescription("");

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

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      // Handle multiple files
      setUploadQueue(files);
      files.forEach((file) => handleFile(file));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file) => handleFile(file));
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full space-y-4">
      {/* Category Selection */}
      <div className="space-y-2">
        <Label htmlFor="category">Document Category</Label>
        <Select
          value={selectedCategory}
          onValueChange={(value) => setSelectedCategory(value as DocumentCategory)}
        >
          <SelectTrigger className="bg-background border-border focus:border-primary">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {categoryOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          {selectedCategory === "Educational" &&
            "Upload degrees, marksheets, certificates, diplomas"}
          {selectedCategory === "Health" &&
            "Upload medical records, insurance documents, prescriptions"}
          {selectedCategory === "Job" &&
            "Upload resumes, employment letters, contracts, offer letters"}
          {selectedCategory === "Land" &&
            "Upload property deeds, land documents, ownership certificates"}
          {selectedCategory === "Vehicle" &&
            "Upload vehicle registration, insurance, ownership documents"}
        </p>
      </div>

      {/* Description (Optional) */}
      <div className="space-y-2">
        <Label htmlFor="description">Description (Optional)</Label>
        <Input
          id="description"
          placeholder="Add a description for this document"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="bg-background border-border focus:border-primary"
        />
      </div>

      {/* Upload Area */}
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
          multiple
          onChange={handleFileInput}
          className="hidden"
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <div className="space-y-2">
              <p className="text-card-foreground font-medium">
                {isDetecting
                  ? "Detecting document type..."
                  : "Uploading to IPFS..."}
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
                PDF, Images, or DOC files (max 10MB) • Multiple files supported
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Upload Queue */}
      {uploadQueue.length > 0 && (
        <div className="space-y-2">
          <Label>Upload Queue ({uploadQueue.length} files)</Label>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {uploadQueue.map((file, index) => (
              <div
                key={index}
                className="flex items-center gap-2 p-2 bg-background border border-border rounded text-sm"
              >
                <FileText className="h-4 w-4 text-primary" />
                <span className="flex-1 truncate">{file.name}</span>
                <span className="text-xs text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedDocumentUpload;

