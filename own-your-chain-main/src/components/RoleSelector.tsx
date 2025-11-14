/**
 * Role Selector Component
 * Allows switching between User, Issuer, and Admin roles
 */

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { User, Building2, Shield, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { UserRole, getCurrentUserRole, setUserRole, getRolePermissions } from "@/utils/roles";

interface RoleSelectorProps {
  onRoleChange?: (role: UserRole) => void;
  showLabel?: boolean;
}

const RoleSelector = ({ onRoleChange, showLabel = true }: RoleSelectorProps) => {
  const [currentRole, setCurrentRole] = useState<UserRole>("user");
  const [isChanging, setIsChanging] = useState(false);

  useEffect(() => {
    setCurrentRole(getCurrentUserRole());
  }, []);

  const handleRoleChange = async (newRole: UserRole) => {
    setIsChanging(true);
    try {
      setUserRole(newRole);
      setCurrentRole(newRole);
      onRoleChange?.(newRole);
      toast.success(`Role changed to ${newRole}`);
    } catch (error) {
      toast.error("Failed to change role");
    } finally {
      setIsChanging(false);
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case "admin":
        return <Shield className="h-4 w-4" />;
      case "issuer":
        return <Building2 className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const permissions = getRolePermissions(currentRole);

  return (
    <div className="space-y-2">
      {showLabel && <label className="text-sm font-medium">Current Role</label>}
      <div className="flex items-center gap-2">
        <Select
          value={currentRole}
          onValueChange={handleRoleChange}
          disabled={isChanging}
        >
          <SelectTrigger className="w-[180px] bg-background border-border">
            <div className="flex items-center gap-2">
              {getRoleIcon(currentRole)}
              <SelectValue />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>User</span>
              </div>
            </SelectItem>
            <SelectItem value="issuer">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                <span>Issuer</span>
              </div>
            </SelectItem>
            <SelectItem value="admin">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>Admin</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
        {isChanging && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      {showLabel && (
        <div className="text-xs text-muted-foreground space-y-1">
          <p>Permissions:</p>
          <div className="flex flex-wrap gap-1">
            {permissions.canUpload && (
              <Badge variant="outline" className="text-xs">Upload</Badge>
            )}
            {permissions.canVerify && (
              <Badge variant="outline" className="text-xs">Verify</Badge>
            )}
            {permissions.canDelete && (
              <Badge variant="outline" className="text-xs">Delete</Badge>
            )}
            {permissions.canViewAll && (
              <Badge variant="outline" className="text-xs">View All</Badge>
            )}
            {permissions.canManageUsers && (
              <Badge variant="outline" className="text-xs">Manage Users</Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleSelector;


