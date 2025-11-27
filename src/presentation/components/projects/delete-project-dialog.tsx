import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { createApiUrl, API_BASE_URL } from '../../../infrastructure/services/api-config';

// Custom Alert component
const CustomAlert = ({ variant, children }: { variant?: string; children: React.ReactNode }) => (
  <View style={[styles.alert, variant === 'destructive' && styles.alertDestructive]}>
    <Ionicons
      name={variant === 'destructive' ? 'warning-outline' : 'information-circle-outline'}
      size={16}
      color={variant === 'destructive' ? '#dc2626' : '#2563eb'}
    />
    <View style={styles.alertContent}>
      {children}
    </View>
  </View>
);

interface DeleteProjectDialogProps {
  project: {
    id: string;
    name: string;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeleteProjectDialog({
  project,
  open,
  onOpenChange,
  onSuccess,
}: DeleteProjectDialogProps) {
  const [projectName, setProjectName] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  // TODO: Get current user from auth context
  const user = { id: 'current-user-id' };

  const isNameMatch = projectName === project.name;
  const canDelete = isNameMatch && !isDeleting;

  // Helper function: Delete related entities
  const deleteRelatedEntities = async (projectId: string) => {
    const entities = [
      'userStories',
      'tasks',
      'sprints',
      'backlogs',
      'okrs',
      'notifications',
      'projectPermissions',
      'projectInvitations'
    ];

    const results = {
      userStories: 0,
      tasks: 0,
      sprints: 0,
      backlogs: 0,
      okrs: 0,
      notifications: 0,
      permissions: 0,
      invitations: 0,
    };

    for (const entity of entities) {
      try {
        // Get all items for this project
        const response = await fetch(createApiUrl(`/${entity}?projectId=${projectId}`));
        if (!response.ok) continue;

        const items = await response.json();

        // Delete each item
        for (const item of items) {
          try {
            await fetch(createApiUrl(`/${entity}/${item.id}`), {
              method: 'DELETE',
            });
            results[entity as keyof typeof results]++;
          } catch (error) {
            console.error(`Error deleting ${entity} ${item.id}:`, error);
          }
        }
      } catch (error) {
        console.error(`Error fetching ${entity}:`, error);
      }
    }

    return results;
  };

  // Helper function: Notify project members
  const notifyProjectMembers = async (projectId: string, projectName: string) => {
    try {
      // Get project permissions to find members
      const permissionsRes = await fetch(createApiUrl(`/projectPermissions?projectId=${projectId}`));
      const permissions = await permissionsRes.json();

      const memberIds = permissions.map((p: any) => p.userId);

      // Create notifications for each member
      const notifications = memberIds.map((memberId: string) => ({
        id: `notif_delete_${Date.now()}_${memberId}`,
        userId: memberId,
        projectId,
        type: 'project_deleted',
        title: 'Proyecto eliminado',
        message: `El proyecto "${projectName}" ha sido eliminado.`,
        data: {
          projectId,
          projectName,
          changeType: 'deleted',
        },
        read: false,
        createdAt: new Date().toISOString(),
        deliveryStatus: 'pending',
      }));

      // Send notifications
      for (const notification of notifications) {
        try {
          await fetch(createApiUrl('/notifications'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(notification),
          });
        } catch (error) {
          console.error('Error sending notification:', error);
        }
      }

      return memberIds.length;
    } catch (error) {
      console.error('Error notifying members:', error);
      return 0;
    }
  };

  const handleDelete = async () => {
    if (!canDelete) return;

    setIsDeleting(true);

    try {
      // First, notify all project members
      const notifiedMembers = await notifyProjectMembers(project.id, project.name);

      // Delete all related entities
      const deletedEntities = await deleteRelatedEntities(project.id);

      // Finally, delete the project itself
      const projectResponse = await fetch(createApiUrl(`/projects/${project.id}`), {
        method: 'DELETE',
      });

      if (!projectResponse.ok) {
        throw new Error('Failed to delete project');
      }

      const notificationMessage = notifiedMembers > 0
        ? ` Se notificó a ${notifiedMembers} miembro(s) del proyecto.`
        : '';

      toast({
        title: "Proyecto eliminado",
        description: `El proyecto y todos sus datos han sido eliminados: ${deletedEntities.userStories} User Stories, ${deletedEntities.tasks} Tasks, ${deletedEntities.sprints} Sprints, ${deletedEntities.backlogs} Backlogs, ${deletedEntities.okrs} OKRs, ${deletedEntities.notifications} Notificaciones.${notificationMessage}`,
      });

      // Reset state
      setProjectName("");
      onOpenChange(false);

      // Call success callback
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Error deleting project:", error);
      toast({
        title: "Error",
        description: "No se pudo eliminar el proyecto. Por favor, intenta de nuevo.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !isDeleting) {
      setProjectName("");
    }
    onOpenChange(newOpen);
  };

  return (
    <Modal visible={open} animationType="fade" transparent={true} onRequestClose={() => handleOpenChange(false)}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Ionicons name="warning-outline" size={24} color="#dc2626" />
              <Text style={styles.title}>Eliminar Proyecto</Text>
            </View>
            <TouchableOpacity onPress={() => handleOpenChange(false)} style={styles.closeButton} disabled={isDeleting}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              <CustomAlert variant="destructive">
                <Text style={styles.alertTitle}>¡Advertencia!</Text>
                <Text style={styles.alertDescription}>
                  Esta acción no se puede deshacer. Esto eliminará permanentemente el proyecto{' '}
                  <Text style={styles.alertProjectName}>{project.name}</Text> y todos sus datos relacionados:
                </Text>
              </CustomAlert>

              <View style={styles.listContainer}>
                <Text style={styles.listItem}>• Todas las User Stories del proyecto</Text>
                <Text style={styles.listItem}>• Todas las Tareas asociadas</Text>
                <Text style={styles.listItem}>• Todos los Sprints</Text>
                <Text style={styles.listItem}>• Todos los OKRs</Text>
                <Text style={styles.listItem}>• Todos los Backlogs</Text>
                <Text style={styles.listItem}>• Historial del proyecto</Text>
                <Text style={styles.listItem}>• Invitaciones pendientes</Text>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>
                  Para confirmar, escribe el nombre del proyecto:{' '}
                  <Text style={styles.projectNameHighlight}>{project.name}</Text>
                </Text>
                <TextInput
                  style={[styles.input, !isNameMatch && projectName.length > 0 && styles.inputError]}
                  placeholder="Escribe el nombre del proyecto"
                  value={projectName}
                  onChangeText={setProjectName}
                  editable={!isDeleting}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {!isNameMatch && projectName.length > 0 && (
                  <Text style={styles.errorText}>El nombre no coincide</Text>
                )}
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => handleOpenChange(false)}
              disabled={isDeleting}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.deleteButton, !canDelete && styles.disabledButton]}
              onPress={handleDelete}
              disabled={!canDelete}
            >
              {isDeleting ? (
                <View style={styles.buttonContent}>
                  <Ionicons name="reload-outline" size={16} color="#ffffff" />
                  <Text style={styles.deleteButtonText}>Eliminando...</Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <Ionicons name="trash-outline" size={16} color="#ffffff" />
                  <Text style={styles.deleteButtonText}>Eliminar proyecto</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
    color: '#dc2626',
  },
  closeButton: {
    padding: 4,
  },
  scrollView: {
    maxHeight: 400,
  },
  content: {
    padding: 20,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  alertDestructive: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  alertContent: {
    flex: 1,
    marginLeft: 8,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#dc2626',
    marginBottom: 4,
  },
  alertDescription: {
    fontSize: 14,
    color: '#dc2626',
    lineHeight: 20,
  },
  alertProjectName: {
    fontWeight: 'bold',
  },
  listContainer: {
    marginBottom: 20,
  },
  listItem: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
    paddingLeft: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  projectNameHighlight: {
    fontWeight: 'bold',
    color: '#111827',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    fontFamily: 'monospace',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  errorText: {
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '500',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
    borderColor: '#9ca3af',
  },
});