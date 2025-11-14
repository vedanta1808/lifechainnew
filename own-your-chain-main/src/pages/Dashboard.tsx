/**
 * Enhanced Dashboard Page
 * Features:
 * - Document upload with IPFS integration
 * - AI document detection and labeling
 * - QR code generation (single and multi-document)
 * - Search and filter functionality
 * - Copy/share QR links
 * - Wallet connection
 * - Modern UI with smooth animations
 */

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  FileText,
  User,
  QrCode,
  Shield,
  CheckCircle,
  Search,
  Filter,
  Copy,
  Share2,
  Download,
  Wallet,
  LogOut,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import EnhancedWalletConnect from "@/components/EnhancedWalletConnect";
import EnhancedDocumentUpload, {
  DocumentCategory,
  Document,
} from "@/components/EnhancedDocumentUpload";
import EnhancedQRCodeModal from "@/components/EnhancedQRCodeModal";
import VerifySection from "@/components/VerifySection";
import ReminderNotifications from "@/components/ReminderNotifications";
import DashboardStatus from "@/components/DashboardStatus";
import DocumentStatusBadge from "@/components/DocumentStatusBadge";
import RoleSelector from "@/components/RoleSelector";
import { formatAddress } from "@/utils/wallet";
import {
  DocumentStatus,
  calculateDocumentStatus,
  DocumentStatusData,
} from "@/utils/documentStatus";
import { scheduleReminders } from "@/utils/reminders";
import { getCurrentUserRole, canAccess } from "@/utils/roles";

// Document interface is now imported from EnhancedDocumentUpload

const Dashboard = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [profileName, setProfileName] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [selectedQRDocument, setSelectedQRDocument] = useState<Document | null>(null);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isMultiQRModalOpen, setIsMultiQRModalOpen] = useState(false);
  const [documentStatuses, setDocumentStatuses] = useState<Map<string, DocumentStatus>>(new Map());
  const navigate = useNavigate();

  // Load documents and profile on mount
  useEffect(() => {
    const authStatus = localStorage.getItem("isAuthenticated");
    if (authStatus !== "true") {
      navigate("/login");
      return;
    }

    const username = localStorage.getItem("username") || "User";
    setProfileName(username);

    // Load documents from localStorage
    const storedDocs = localStorage.getItem("documents");
    if (storedDocs) {
      try {
        setDocuments(JSON.parse(storedDocs));
      } catch (error) {
        console.error("Error loading documents:", error);
      }
    }

    // Check for wallet connection
    const storedWallet = localStorage.getItem("walletAddress");
    if (storedWallet) {
      setWalletAddress(storedWallet);
    }

    // Calculate document statuses
    calculateStatuses();
    
    // Schedule reminders
    scheduleRemindersForDocuments();
  }, [navigate]);

  // Recalculate statuses when documents change
  useEffect(() => {
    calculateStatuses();
    scheduleRemindersForDocuments();
  }, [documents]);

  // Calculate document statuses
  const calculateStatuses = () => {
    const statusMap = new Map<string, DocumentStatus>();
    
    documents.forEach((doc) => {
      const statusData: DocumentStatusData = {
        id: doc.id,
        name: doc.name,
        status: "uploaded",
        uploadedAt: doc.uploadedAt,
        verifiedAt: doc.verified ? doc.uploadedAt : undefined,
        hash: doc.cid,
      };
      
      const status = calculateDocumentStatus(statusData);
      statusMap.set(doc.id, status);
    });
    
    setDocumentStatuses(statusMap);
  };

  // Schedule reminders for documents
  const scheduleRemindersForDocuments = async () => {
    const statusDataList: DocumentStatusData[] = documents.map((doc) => {
      const statusData: DocumentStatusData = {
        id: doc.id,
        name: doc.name,
        status: "uploaded",
        uploadedAt: doc.uploadedAt,
        verifiedAt: doc.verified ? doc.uploadedAt : undefined,
        hash: doc.cid,
      };
      return {
        ...statusData,
        status: calculateDocumentStatus(statusData),
      };
    });
    
    await scheduleReminders(statusDataList);
  };

  // Handle document upload completion
  const handleUploadComplete = (document: Document) => {
    setDocuments((prev) => [...prev, document]);
    // Auto-generate QR code after upload
    setTimeout(() => {
      setSelectedQRDocument(document);
      setIsQRModalOpen(true);
    }, 500);
  };

  // Handle wallet connection
  const handleWalletConnect = (address: string) => {
    setWalletAddress(address);
    localStorage.setItem("walletAddress", address);
  };

  const handleWalletDisconnect = () => {
    setWalletAddress(null);
    localStorage.removeItem("walletAddress");
  };

  // Generate verification URL for a document
  const generateVerificationUrl = (document: Document): string => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/verification?doc=${document.id}&cid=${document.cid}`;
  };

  // Generate multi-document verification URL
  const generateMultiDocumentUrl = (): string => {
    const baseUrl = window.location.origin;
    const docIds = documents.map((d) => d.id).join(",");
    return `${baseUrl}/verification?docs=${docIds}`;
  };

  // Handle QR code generation for single document
  const handleGenerateQR = (document: Document) => {
    setSelectedQRDocument(document);
    setIsQRModalOpen(true);
  };

  // Handle multi-document QR code generation
  const handleGenerateMultiQR = () => {
    if (documents.length === 0) {
      toast.error("No documents available");
      return;
    }
    setIsMultiQRModalOpen(true);
  };

  // Copy document link
  const handleCopyLink = (document: Document) => {
    const url = generateVerificationUrl(document);
    navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard!");
  };

  // Share document link
  const handleShareLink = async (document: Document) => {
    const url = generateVerificationUrl(document);
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.name,
          text: `Verify this ${document.documentType} document on LifeChain`,
          url,
        });
        toast.success("Shared successfully!");
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          toast.error("Failed to share");
        }
      }
    } else {
      handleCopyLink(document);
    }
  };

  // Filter and search documents
  const filteredDocuments = useMemo(() => {
    let filtered = documents;

    // Apply type filter
    if (filterType !== "all") {
      filtered = filtered.filter((doc) => doc.documentType === filterType);
    }

    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (doc) =>
          doc.name.toLowerCase().includes(query) ||
          doc.documentType.toLowerCase().includes(query) ||
          doc.cid.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [documents, filterType, searchQuery]);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("walletAddress");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  // Get document type badge color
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
        <div className="container mx-auto max-w-7xl">
          {/* Header Section */}
          <div className="mb-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
                  Your Identity Vault
                </h1>
                <p className="text-muted-foreground">
                  DID: did:lifechain:
                  {localStorage.getItem("userEmail")?.split("@")[0] || "user"}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <RoleSelector onRoleChange={() => window.location.reload()} />
                <EnhancedWalletConnect
                  onConnect={(address, signer) => handleWalletConnect(address)}
                  onDisconnect={handleWalletDisconnect}
                  showSignButton={true}
                />
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="border-primary/50 hover:border-primary"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>

          {/* Reminder Notifications */}
          <ReminderNotifications
            documents={documents.map((doc) => ({
              ...doc,
              status: documentStatuses.get(doc.id) || "not_uploaded",
            }))}
            onRefresh={calculateStatuses}
          />

          {/* Dashboard Status */}
          <DashboardStatus
            documents={documents.map((doc) => ({
              id: doc.id,
              name: doc.name,
              status: documentStatuses.get(doc.id) || "not_uploaded",
              uploadedAt: doc.uploadedAt,
              verifiedAt: doc.verified ? doc.uploadedAt : undefined,
              expiresAt: undefined,
            }))}
          />

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-card border-primary/30">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Documents</p>
                    <p className="text-2xl font-bold text-card-foreground">
                      {documents.length}
                    </p>
                  </div>
                  <FileText className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-primary/30">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Verified</p>
                    <p className="text-2xl font-bold text-card-foreground">
                      {documents.filter((d) => d.verified).length}
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-400" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-primary/30">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Wallet</p>
                    <p className="text-sm font-medium text-card-foreground">
                      {walletAddress ? formatAddress(walletAddress) : "Not Connected"}
                    </p>
                  </div>
                  <Wallet className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column - Upload and Profile */}
            <div className="lg:col-span-1 space-y-6">
              {/* Upload Section */}
              <Card className="bg-card border-primary/30 animate-slide-up">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-primary" />
                    <CardTitle>Upload Documents</CardTitle>
                  </div>
                  <CardDescription>Store credentials on IPFS</CardDescription>
                </CardHeader>
                <CardContent>
                  <EnhancedDocumentUpload onUploadComplete={handleUploadComplete} />
                </CardContent>
              </Card>

              {/* Profile Section */}
              <Card className="bg-card border-primary/30 animate-slide-up">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    <CardTitle>Profile Details</CardTitle>
                  </div>
                  <CardDescription>Manage your decentralized identity</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="bg-background border-border focus:border-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Input
                      id="bio"
                      placeholder="Tell us about yourself"
                      value={profileBio}
                      onChange={(e) => setProfileBio(e.target.value)}
                      className="bg-background border-border focus:border-primary"
                    />
                  </div>
                  <Button
                    onClick={() => {
                      localStorage.setItem("username", profileName);
                      toast.success("Profile updated successfully!");
                    }}
                    className="w-full bg-gradient-primary hover:shadow-glow-cyan transition-all"
                  >
                    Update Profile
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Documents List and Verify Section */}
            <div className="lg:col-span-2 space-y-6">
              {/* Verify Section */}
              <VerifySection />

              {/* Documents List */}
              <Card className="bg-card border-primary/30 animate-slide-up">
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        <CardTitle>Your Credentials</CardTitle>
                      </div>
                      <CardDescription>
                        Verified documents stored on the blockchain
                      </CardDescription>
                    </div>
                    {documents.length > 0 && (
                      <Button
                        onClick={handleGenerateMultiQR}
                        variant="outline"
                        className="border-primary/50 hover:border-primary"
                      >
                        <QrCode className="h-4 w-4 mr-2" />
                        Multi-Document QR
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Search and Filter */}
                  <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search documents..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-background border-border focus:border-primary"
                      />
                    </div>
                    <Select value={filterType} onValueChange={setFilterType}>
                      <SelectTrigger className="w-full md:w-[180px] bg-background border-border">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter by type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="Degree">Degree</SelectItem>
                        <SelectItem value="Marks">Marks</SelectItem>
                        <SelectItem value="ID">ID</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Documents List */}
                  {filteredDocuments.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Shield className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p>
                        {documents.length === 0
                          ? "No documents uploaded yet"
                          : "No documents match your search"}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredDocuments.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex flex-col md:flex-row md:items-center md:justify-between p-4 bg-background border border-border rounded-lg hover:border-primary/50 transition-colors gap-4"
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <p className="font-medium text-card-foreground truncate">
                                  {doc.name}
                                </p>
                                <Badge
                                  className={`text-xs ${getDocumentTypeColor(
                                    doc.documentType
                                  )}`}
                                >
                                  {doc.documentType}
                                </Badge>
                                <DocumentStatusBadge
                                  status={documentStatuses.get(doc.id) || "not_uploaded"}
                                />
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span>
                                  {new Date(doc.uploadedAt).toLocaleDateString()}
                                </span>
                                {doc.verified && (
                                  <div className="flex items-center gap-1 text-primary">
                                    <CheckCircle className="h-3 w-3" />
                                    <span>Verified</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleGenerateQR(doc)}
                              className="border-primary/50 hover:border-primary"
                            >
                              <QrCode className="h-4 w-4 mr-1" />
                              QR
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCopyLink(doc)}
                              className="border-primary/50 hover:border-primary"
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleShareLink(doc)}
                              className="border-primary/50 hover:border-primary"
                            >
                              <Share2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.open(doc.ipfsUrl, "_blank")}
                              className="border-primary/50 hover:border-primary"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Modals */}
      {selectedQRDocument && (
        <EnhancedQRCodeModal
          open={isQRModalOpen}
          onOpenChange={setIsQRModalOpen}
          documentId={selectedQRDocument.id}
          documentName={selectedQRDocument.name}
          documentType={selectedQRDocument.documentType}
          verificationUrl={generateVerificationUrl(selectedQRDocument)}
        />
      )}

      <EnhancedQRCodeModal
        open={isMultiQRModalOpen}
        onOpenChange={setIsMultiQRModalOpen}
        verificationUrl={generateMultiDocumentUrl()}
        isMultiDocument={true}
        documentIds={documents.map((d) => d.id)}
      />
    </div>
  );
};

export default Dashboard;
