import { useState, useEffect } from 'react';
import { createApiUrl } from '../../infrastructure/services/api-config';

type ProjectPermission = "read" | "write" | "manage_project" | "manage_members" | "manage_permissions";

interface UserPermissions {
  userId: string;
  role: string;
  read: boolean;
  write: boolean;
  manage_project: boolean;
  manage_members: boolean;
  manage_permissions: boolean;
}

export function useProjectPermissions(projectId: string, userId: string) {
  const [permissions, setPermissions] = useState<UserPermissions | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId || !userId) {
      setIsLoading(false);
      return;
    }

    fetchPermissions();
  }, [projectId, userId]);

  const fetchPermissions = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(
        createApiUrl(`/projectPermissions?projectId=${projectId}&userId=${userId}`)
      );

      if (!response.ok) {
        throw new Error('Error al cargar permisos');
      }

      const permissionsData = await response.json();

      // Si no hay permisos específicos, verificar si el usuario es miembro del proyecto
      if (permissionsData.length === 0) {
        const projectResponse = await fetch(createApiUrl(`/projects/${projectId}`));
        if (projectResponse.ok) {
          const project = await projectResponse.json();
          const isMember = project.members?.includes(userId);

          if (isMember) {
            // Permisos por defecto para miembros
            setPermissions({
              userId,
              role: 'developer',
              read: true,
              write: true,
              manage_project: false,
              manage_members: false,
              manage_permissions: false
            });
          } else {
            setPermissions(null);
          }
        }
      } else {
        setPermissions(permissionsData[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setPermissions(null);
    } finally {
      setIsLoading(false);
    }
  };

  const hasPermission = (permission: ProjectPermission): boolean => {
    if (!permissions) return false;

    switch (permission) {
      case 'read':
        return permissions.read;
      case 'write':
        return permissions.write;
      case 'manage_project':
        return permissions.manage_project;
      case 'manage_members':
        return permissions.manage_members;
      case 'manage_permissions':
        return permissions.manage_permissions;
      default:
        return false;
    }
  };

  const refreshPermissions = () => {
    fetchPermissions();
  };

  return {
    permissions,
    isLoading,
    error,
    hasPermission,
    refreshPermissions
  };
}