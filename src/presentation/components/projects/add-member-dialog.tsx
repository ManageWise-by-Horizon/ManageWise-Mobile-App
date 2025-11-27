import React, { useState, useEffect } from 'react';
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
import { createApiUrl } from '../../../infrastructure/services/api-config';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

// Custom Checkbox component
const Checkbox = ({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (checked: boolean) => void }) => (
  <TouchableOpacity
    style={[styles.checkbox, checked && styles.checkboxChecked]}
    onPress={() => onCheckedChange(!checked)}
  >
    {checked && <Ionicons name="checkmark" size={16} color="#ffffff" />}
  </TouchableOpacity>
);

// Custom Avatar component
const Avatar = ({ source, fallback, size = 40 }: { source?: string; fallback: string; size?: number }) => (
  <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
    {source ? (
      // In a real app, you'd use Image component here
      <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#3b82f6' }]}>
        <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>{fallback}</Text>
      </View>
    ) : (
      <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#3b82f6' }]}>
        <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>{fallback}</Text>
      </View>
    )}
  </View>
);

// Custom Badge component
const Badge = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <View style={styles.badge}>
    <Text style={styles.badgeText}>{children}</Text>
  </View>
);

// Función helper para generar IDs únicos
const generateUniqueId = (prefix: string) => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

interface AddMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  currentMembers: string[];
  currentUserId: string;
  onMemberAdded: () => void;
}

export function AddMemberDialog({
  open,
  onOpenChange,
  projectId,
  currentMembers,
  currentUserId,
  onMemberAdded,
}: AddMemberDialogProps) {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [emailInvites, setEmailInvites] = useState('');
  const [activeTab, setActiveTab] = useState('existing');
  const [isLoading, setIsLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (open) {
      fetchAvailableUsers();
      checkAdminPermissions();
    }
  }, [open]);

  const checkAdminPermissions = async () => {
    try {
      // Verificar si el usuario actual es administrador del proyecto
      const projectRes = await fetch(createApiUrl(`/projects/${projectId}`));
      const project = await projectRes.json();

      // Verificar si es el creador del proyecto
      const isCreator = project.createdBy === currentUserId;

      // Verificar permisos específicos en la tabla de permisos
      const permissionsRes = await fetch(createApiUrl(`/projectPermissions?projectId=${projectId}&userId=${currentUserId}`));
      const permissions = await permissionsRes.json();

      const hasManagePermission = permissions.some((perm: any) =>
        perm.userId === currentUserId && perm.manage_members === true
      );

      setIsAdmin(isCreator || hasManagePermission);
    } catch (error) {
      console.error('[v0] Error checking admin permissions:', error);
      setIsAdmin(false);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      const response = await fetch(createApiUrl('/users'));
      const data = await response.json();
      // Filter out users already in the project
      const availableUsers = data.filter((u: User) => !currentMembers.includes(u.id));
      setUsers(availableUsers);
    } catch (error) {
      console.error('[v0] Error fetching users:', error);
    }
  };

  // Función helper para crear invitación y notificación
  const createInvitationAndNotification = async (
    invitedUser: User,
    project: any,
    currentUserData: User | undefined,
    invitationMessage: string
  ) => {
    // Verificar si ya tiene una invitación pendiente
    const existingInvitationsRes = await fetch(
      createApiUrl(`/projectInvitations?projectId=${projectId}&email=${invitedUser.email}&status=pending`)
    );
    const existingInvitations = await existingInvitationsRes.json();

    if (existingInvitations.length > 0) {
      return; // Ya tiene invitación pendiente
    }

    // Crear invitación
    const invitation = {
      id: generateUniqueId('inv'),
      projectId,
      email: invitedUser.email,
      invitedBy: currentUserId,
      message: invitationMessage,
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    };

    await fetch(createApiUrl('/projectInvitations'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invitation),
    });

    // Crear notificación para el usuario invitado
    const notification = {
      id: generateUniqueId('notif_inv'),
      userId: invitedUser.id,
      projectId,
      type: 'project_invitation',
      title: 'Invitación a proyecto',
      message: invitationMessage,
      data: {
        projectId,
        projectName: project.name,
        invitationId: invitation.id,
        invitedBy: currentUserId,
        invitedByName: currentUserData?.name || 'Usuario desconocido',
        email: invitedUser.email,
        changeType: 'invited',
      },
      read: false,
      createdAt: new Date().toISOString(),
      deliveryStatus: 'pending',
    };

    await fetch(createApiUrl('/notifications'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(notification),
    });
  };

  const handleAddMembers = async () => {
    if (selectedUsers.length === 0) return;

    if (!isAdmin) {
      toast({
        title: 'Permisos insuficientes',
        description: 'Solo los administradores del proyecto pueden invitar nuevos miembros',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const projectRes = await fetch(createApiUrl(`/projects/${projectId}`));
      const project = await projectRes.json();

      const usersRes = await fetch(createApiUrl('/users'));
      const allUsers = await usersRes.json();
      const currentUserData = allUsers.find((u: User) => u.id === currentUserId);
      const invitationMessage = message || `Te invitamos a formar parte del proyecto "${project.name}"`;

      // Crear invitaciones para cada usuario
      const invitationsPromises = selectedUsers.map(async (userId) => {
        const invitedUser = allUsers.find((u: User) => u.id === userId);
        if (!invitedUser) return;

        await createInvitationAndNotification(invitedUser, project, currentUserData, invitationMessage);
      });

      await Promise.all(invitationsPromises);

      toast({
        title: 'Invitaciones enviadas',
        description: `Se enviaron ${selectedUsers.length} invitación(es). Los usuarios deben aceptar para unirse al proyecto.`,
      });

      setSelectedUsers([]);
      setMessage('');
      setEmailInvites('');
      onOpenChange(false);
      onMemberAdded();
    } catch (error) {
      console.error('[v0] Error sending invitations:', error);
      toast({
        title: 'Error',
        description: 'No se pudieron enviar las invitaciones',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Función helper para crear invitación por email
  const createEmailInvitation = async (email: string, project: any, userInviter: User) => {
    const invitation = {
      id: generateUniqueId('inv'),
      projectId,
      email,
      invitedBy: userInviter.id,
      message: message || 'Te invitamos a formar parte de nuestro equipo en este proyecto.',
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    };

    await fetch(createApiUrl('/projectInvitations'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invitation),
    });

    const invitationNotification = {
      id: generateUniqueId('notif_inv'),
      userId: null,
      projectId,
      type: 'email_invitation',
      title: 'Invitación a proyecto',
      message: `Has sido invitado a unirte al proyecto "${project.name}"`,
      data: {
        projectId,
        projectName: project.name,
        invitationId: invitation.id,
        invitedBy: invitation.invitedBy,
        email: invitation.email,
        changeType: 'invited',
      },
      read: false,
      createdAt: new Date().toISOString(),
      deliveryStatus: 'pending',
    };

    await fetch(createApiUrl('/notifications'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invitationNotification),
    });
  };

  const handleEmailInvites = async () => {
    if (!isAdmin) {
      toast({
        title: 'Permisos insuficientes',
        description: 'Solo los administradores del proyecto pueden invitar nuevos miembros',
        variant: 'destructive',
      });
      return;
    }

    const emails = emailInvites
      .split(',')
      .map((email) => email.trim())
      .filter((email) => email.length > 0);

    if (emails.length === 0) {
      toast({
        title: 'Error',
        description: 'Por favor ingresa al menos un email',
        variant: 'destructive',
      });
      return;
    }

    // Validar formato de email
    const invalidEmails = emails.filter((email) => !validateEmail(email));
    if (invalidEmails.length > 0) {
      toast({
        title: 'Formato de email inválido',
        description: `Los siguientes emails no son válidos: ${invalidEmails.join(', ')}`,
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      // Verificar si los emails ya pertenecen a usuarios del proyecto
      const allUsersRes = await fetch(createApiUrl('/users'));
      const allUsers = await allUsersRes.json();

      // Obtener usuarios actuales del proyecto
      const projectRes = await fetch(createApiUrl(`/projects/${projectId}`));
      const project = await projectRes.json();

      const projectMemberEmails = allUsers
        .filter((user: User) => project.members.includes(user.id))
        .map((user: User) => user.email);

      const duplicateEmails = emails.filter((email) =>
        projectMemberEmails.includes(email)
      );

      if (duplicateEmails.length > 0) {
        toast({
          title: 'Usuario ya es miembro del proyecto',
          description: `Los siguientes usuarios ya pertenecen al proyecto: ${duplicateEmails.join(', ')}`,
          variant: 'destructive',
        });
        return;
      }

      // Registrar invitaciones
      const currentUserRes = await fetch(createApiUrl(`/users/${currentUserId}`));
      const userInviter = await currentUserRes.json();

      for (const email of emails) {
        await createEmailInvitation(email, project, userInviter);
      }

      // Simular envío de emails
      await new Promise((resolve) => setTimeout(resolve, 2000));

      toast({
        title: 'Invitaciones enviadas por email',
        description: `Se enviaron invitaciones a ${emails.length} email(s)`,
      });

      setSelectedUsers([]);
      setMessage('');
      setEmailInvites('');
      onOpenChange(false);
      onMemberAdded();
    } catch (error) {
      console.error('[v0] Error sending email invites:', error);
      toast({
        title: 'Error',
        description: 'No se pudieron enviar las invitaciones por email',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleBadge = (role: string) => {
    const roleMap: Record<string, { label: string; color: string }> = {
      scrum_master: { label: 'Scrum Master', color: 'bg-chart-1' },
      product_owner: { label: 'Product Owner', color: 'bg-chart-2' },
      developer: { label: 'Developer', color: 'bg-chart-3' },
    };
    return roleMap[role] || { label: role, color: 'bg-muted' };
  };

  return (
    <Modal visible={open} animationType="slide" onRequestClose={() => onOpenChange(false)}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Ionicons name="person-add-outline" size={24} color="#3b82f6" />
            <Text style={styles.title}>Invitar Miembros al Proyecto</Text>
          </View>
          <TouchableOpacity onPress={() => onOpenChange(false)} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        <Text style={styles.description}>
          Agrega usuarios existentes o invita nuevos miembros por correo electrónico
        </Text>

        {!isAdmin && (
          <View style={styles.warning}>
            <Ionicons name="warning-outline" size={16} color="#d97706" />
            <View style={styles.warningContent}>
              <Text style={styles.warningTitle}>Permisos requeridos</Text>
              <Text style={styles.warningText}>
                Solo los administradores del proyecto pueden invitar nuevos miembros.
                Contacta al administrador si necesitas agregar alguien al proyecto.
              </Text>
            </View>
          </View>
        )}

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'existing' && styles.activeTab, !isAdmin && styles.disabledTab]}
            onPress={() => isAdmin && setActiveTab('existing')}
            disabled={!isAdmin}
          >
            <Text style={[styles.tabText, activeTab === 'existing' && styles.activeTabText, !isAdmin && styles.disabledTabText]}>
              Usuarios Existentes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'email' && styles.activeTab, !isAdmin && styles.disabledTab]}
            onPress={() => isAdmin && setActiveTab('email')}
            disabled={!isAdmin}
          >
            <Text style={[styles.tabText, activeTab === 'email' && styles.activeTabText, !isAdmin && styles.disabledTabText]}>
              Invitar por Email
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {activeTab === 'existing' && (
            <View style={styles.tabContent}>
              {/* Custom Message */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  Mensaje de invitación <Text style={styles.optional}>(opcional)</Text>
                </Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Ej: ¡Hola! Te invitamos a formar parte de nuestro equipo en este emocionante proyecto..."
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Users List */}
              <View style={styles.usersList}>
                {users.length === 0 ? (
                  <Text style={styles.emptyText}>
                    No hay usuarios disponibles para invitar
                  </Text>
                ) : (
                  users.map((user) => {
                    const roleBadge = getRoleBadge(user.role);
                    const isSelected = selectedUsers.includes(user.id);

                    return (
                      <View key={user.id} style={styles.userItem}>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedUsers([...selectedUsers, user.id]);
                            } else {
                              setSelectedUsers(selectedUsers.filter((id) => id !== user.id));
                            }
                          }}
                        />
                        <Avatar
                          fallback={user.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                          size={40}
                        />
                        <View style={styles.userInfo}>
                          <Text style={styles.userName}>{user.name}</Text>
                          <Text style={styles.userEmail}>{user.email}</Text>
                          <Badge>{roleBadge.label}</Badge>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            </View>
          )}

          {activeTab === 'email' && (
            <View style={styles.tabContent}>
              {/* Custom Message */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  Mensaje de invitación <Text style={styles.optional}>(opcional)</Text>
                </Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Ej: ¡Hola! Te invitamos a formar parte de nuestro equipo en este emocionante proyecto..."
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Email Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Direcciones de correo electrónico</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="usuario1@ejemplo.com, usuario2@ejemplo.com, usuario3@ejemplo.com"
                  value={emailInvites}
                  onChangeText={setEmailInvites}
                  multiline
                  numberOfLines={4}
                />
                <Text style={styles.helperText}>
                  Separa múltiples emails con comas. Se enviará una invitación a cada dirección.
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => onOpenChange(false)}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>

          {activeTab === 'existing' ? (
            <TouchableOpacity
              style={[styles.button, styles.primaryButton, (isLoading || selectedUsers.length === 0) && styles.disabledButton]}
              onPress={handleAddMembers}
              disabled={isLoading || selectedUsers.length === 0}
            >
              {isLoading ? (
                <View style={styles.buttonContent}>
                  <Ionicons name="reload-outline" size={16} color="#9ca3af" />
                  <Text style={styles.disabledButtonText}>Invitando...</Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <Ionicons name="person-add-outline" size={16} color="#ffffff" />
                  <Text style={styles.primaryButtonText}>
                    Invitar {selectedUsers.length > 0 && `(${selectedUsers.length})`}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.primaryButton, (isLoading || !emailInvites.trim()) && styles.disabledButton]}
              onPress={handleEmailInvites}
              disabled={isLoading || !emailInvites.trim()}
            >
              {isLoading ? (
                <View style={styles.buttonContent}>
                  <Ionicons name="reload-outline" size={16} color="#9ca3af" />
                  <Text style={styles.disabledButtonText}>Enviando...</Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <Ionicons name="mail-outline" size={16} color="#ffffff" />
                  <Text style={styles.primaryButtonText}>Enviar Invitaciones</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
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
    color: '#111827',
  },
  closeButton: {
    padding: 4,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#f59e0b',
    borderRadius: 8,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  warningContent: {
    flex: 1,
    marginLeft: 12,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
    marginBottom: 4,
  },
  warningText: {
    fontSize: 14,
    color: '#92400e',
    lineHeight: 20,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  activeTab: {
    backgroundColor: '#3b82f6',
  },
  disabledTab: {
    backgroundColor: '#f9fafb',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  activeTabText: {
    color: '#ffffff',
  },
  disabledTabText: {
    color: '#9ca3af',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  tabContent: {
    // Container for tab content
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  optional: {
    color: '#6b7280',
    fontWeight: 'normal',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  usersList: {
    // Container for users
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6b7280',
    paddingVertical: 32,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#ffffff',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  badge: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 10,
    color: '#374151',
    fontWeight: '500',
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
  primaryButton: {
    backgroundColor: '#3b82f6',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
  },
  disabledButtonText: {
    color: '#9ca3af',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});