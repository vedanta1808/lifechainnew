/**
 * Document Status Badge Component
 * Shows document status with color coding
 */

import { Badge } from "@/components/ui/badge";
import {
  DocumentStatus,
  getStatusColor,
  getStatusLabel,
} from "@/utils/documentStatus";
import { CheckCircle, Clock, XCircle, Upload, AlertTriangle } from "lucide-react";

interface DocumentStatusBadgeProps {
  status: DocumentStatus;
  showIcon?: boolean;
}

const DocumentStatusBadge = ({
  status,
  showIcon = true,
}: DocumentStatusBadgeProps) => {
  const colorClass = getStatusColor(status);
  const label = getStatusLabel(status);

  const getIcon = () => {
    switch (status) {
      case "verified":
        return <CheckCircle className="h-3 w-3" />;
      case "pending":
        return <Clock className="h-3 w-3" />;
      case "expired":
      case "tampered":
        return <XCircle className="h-3 w-3" />;
      case "uploaded":
        return <Upload className="h-3 w-3" />;
      case "not_uploaded":
        return <AlertTriangle className="h-3 w-3" />;
      default:
        return null;
    }
  };

  return (
    <Badge className={`${colorClass} flex items-center gap-1`}>
      {showIcon && getIcon()}
      {label}
    </Badge>
  );
};

export default DocumentStatusBadge;


