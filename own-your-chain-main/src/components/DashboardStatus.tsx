/**
 * Dashboard Status Component
 * Shows overall dashboard status with statistics
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  Clock,
  XCircle,
  Upload,
  AlertTriangle,
  FileText,
} from "lucide-react";
import { DocumentStatus, getStatusColor } from "@/utils/documentStatus";
import DocumentStatusBadge from "./DocumentStatusBadge";

interface DashboardStatusProps {
  documents: Array<{
    id: string;
    name: string;
    status: DocumentStatus;
    uploadedAt?: string;
    verifiedAt?: string;
    expiresAt?: string;
  }>;
}

const DashboardStatus = ({ documents }: DashboardStatusProps) => {
  // Calculate statistics
  const stats = {
    total: documents.length,
    uploaded: documents.filter((d) => d.status === "uploaded").length,
    not_uploaded: documents.filter((d) => d.status === "not_uploaded").length,
    verified: documents.filter((d) => d.status === "verified").length,
    pending: documents.filter((d) => d.status === "pending").length,
    expired: documents.filter((d) => d.status === "expired").length,
    tampered: documents.filter((d) => d.status === "tampered").length,
  };

  const statusCards = [
    {
      label: "Total Documents",
      value: stats.total,
      icon: FileText,
      color: "text-primary",
    },
    {
      label: "Uploaded",
      value: stats.uploaded,
      icon: Upload,
      color: "text-blue-400",
    },
    {
      label: "Not Uploaded",
      value: stats.not_uploaded,
      icon: AlertTriangle,
      color: "text-gray-400",
    },
    {
      label: "Verified",
      value: stats.verified,
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "text-yellow-400",
    },
    {
      label: "Expired",
      value: stats.expired,
      icon: XCircle,
      color: "text-red-400",
    },
    {
      label: "Tampered",
      value: stats.tampered,
      icon: XCircle,
      color: "text-red-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
      {statusCards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} className="bg-card border-primary/30">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    {card.label}
                  </p>
                  <p className={`text-2xl font-bold ${card.color}`}>
                    {card.value}
                  </p>
                </div>
                <Icon className={`h-6 w-6 ${card.color} opacity-50`} />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default DashboardStatus;


