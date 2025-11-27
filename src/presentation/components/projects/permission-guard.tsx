import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// Import the project permissions hook
import { useProjectPermissions } from '../../hooks/use-project-permissions';

interface PermissionGuardProps {
  children: React.ReactNode;
  projectId: string;
  userId: string;
  requiredPermission: "read" | "write" | "manage_project" | "manage_members" | "manage_permissions";
  showError?: boolean;
}

interface PermissionWrapperProps {
  children: (hasPermission: boolean) => React.ReactNode;
  projectId: string;
  userId: string;
  requiredPermission: "read" | "write" | "manage_project" | "manage_members" | "manage_permissions";
}

// Custom Alert component for React Native
const Alert = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <View style={{
    borderWidth: 1,
    borderColor: '#fbbf24',
    backgroundColor: '#fefce8',
    borderRadius: 8,
    padding: 16,
    marginVertical: 8,
  }}>
    {children}
  </View>
);

const AlertDescription = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <Text style={{
    color: '#92400e',
    fontSize: 14,
    lineHeight: 20,
  }}>
    {children}
  </Text>
);

export function PermissionGuard({
  children,
  projectId,
  userId,
  requiredPermission,
  showError = false
}: PermissionGuardProps) {
  const { hasPermission } = useProjectPermissions(projectId, userId);

  const canAccess = hasPermission(requiredPermission);

  if (!canAccess) {
    if (showError) {
      return (
        <Alert>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Ionicons name="lock-closed" size={16} color="#d97706" style={{ marginRight: 8, marginTop: 2 }} />
            <AlertDescription>
              No tienes permisos para acceder a esta sección del proyecto.
            </AlertDescription>
          </View>
        </Alert>
      );
    }
    return null;
  }

  return <>{children}</>;
}

export function PermissionWrapper({
  children,
  projectId,
  userId,
  requiredPermission
}: PermissionWrapperProps) {
  const { hasPermission } = useProjectPermissions(projectId, userId);

  const canAccess = hasPermission(requiredPermission);

  return <>{children(canAccess)}</>;
}