/**
 * Role-Based Access Control
 * Handles User, Issuer, and Admin roles
 */

import { UserRole } from "./documentStatus";

export interface RolePermissions {
  canUpload: boolean;
  canVerify: boolean;
  canDelete: boolean;
  canViewAll: boolean;
  canManageUsers: boolean;
  canViewReports: boolean;
}

/**
 * Get permissions for a role
 */
export const getRolePermissions = (role: UserRole): RolePermissions => {
  switch (role) {
    case "admin":
      return {
        canUpload: true,
        canVerify: true,
        canDelete: true,
        canViewAll: true,
        canManageUsers: true,
        canViewReports: true,
      };

    case "issuer":
      return {
        canUpload: true,
        canVerify: true,
        canDelete: false,
        canViewAll: false,
        canManageUsers: false,
        canViewReports: false,
      };

    case "user":
    default:
      return {
        canUpload: true,
        canVerify: false,
        canDelete: false,
        canViewAll: false,
        canManageUsers: false,
        canViewReports: false,
      };
  }
};

/**
 * Check if user has permission
 */
export const hasPermission = (
  role: UserRole,
  permission: keyof RolePermissions
): boolean => {
  const permissions = getRolePermissions(role);
  return permissions[permission];
};

/**
 * Get current user role
 */
export const getCurrentUserRole = (): UserRole => {
  const role = localStorage.getItem("userRole") || "user";
  return role as UserRole;
};

/**
 * Set user role
 */
export const setUserRole = (role: UserRole): void => {
  localStorage.setItem("userRole", role);
};

/**
 * Check if user can access feature
 */
export const canAccess = (feature: keyof RolePermissions): boolean => {
  const role = getCurrentUserRole();
  return hasPermission(role, feature);
};


