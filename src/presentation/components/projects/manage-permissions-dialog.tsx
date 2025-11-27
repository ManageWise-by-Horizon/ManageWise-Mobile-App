import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Switch as RNSwitch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { createApiUrl } from '../../../infrastructure/services/api-config';

// Custom Card components
const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>
    {children}
  </View>
);

const CardHeader = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.cardHeader}>
    {children}
  </View>
);

const CardContent = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.cardContent}>
    {children}
  </View>
);

const CardTitle = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <Text style={[styles.cardTitle, style]}>{children}</Text>
);

const CardDescription = ({ children }: { children: React.ReactNode }) => (
  <Text style={styles.cardDescription}>{children}</Text>
);

// Custom Avatar component
const Avatar = ({ children, size = 40 }: { children: React.ReactNode; size?: number }) => (
  <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
    {children}
  </View>
);

const AvatarImage = ({ source }: { source?: string }) => {
  // In a real app, you'd use Image component here
  return null;
};

const AvatarFallback = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.avatarFallback}>
    <Text style={styles.avatarFallbackText}>{children}</Text>
  </View>
);

// Custom Badge component
const Badge = ({ children, variant, style }: { children: React.ReactNode; variant?: string; style?: any }) => (
  <View style={[
    styles.badge,
    variant === 'secondary' && styles.badgeSecondary,
    variant === 'outline' && styles.badgeOutline,
    style
  ]}>
    <Text style={[
      styles.badgeText,
      variant === 'secondary' && styles.badgeTextSecondary,
      variant === 'outline' && styles.badgeTextOutline
    ]}>
      {children}
    </Text>
  </View>
);

// Custom Select/Dropdown component
const SelectContext = React.createContext<{
  value: string;
  onValueChange: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

const Select = ({ children, value, onValueChange, disabled }: {
  children: React.ReactNode;
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <SelectContext.Provider value={{ value: value || '', onValueChange: onValueChange || (() => {}), open, setOpen }}>
      <View>
        {React.Children.map(children, (child) =>
          React.isValidElement(child) ? React.cloneElement(child as React.ReactElement<any>, { disabled }) : child
        )}
      </View>
    </SelectContext.Provider>
  );
};

const SelectTrigger = ({ children, disabled }: { children: React.ReactNode; disabled?: boolean }) => {
  const context = React.useContext(SelectContext);
  if (!context) return null;

  return (
    <TouchableOpacity
      style={[styles.selectTrigger, disabled && styles.disabled]}
      onPress={() => !disabled && context.setOpen(!context.open)}
      disabled={disabled}
    >
      {children}
    </TouchableOpacity>
  );
};

const SelectValue = ({ placeholder }: { placeholder?: string }) => {
  const context = React.useContext(SelectContext);
  if (!context) return null;

  return (
    <Text style={styles.selectValue}>
      {context.value || placeholder || 'Seleccionar...'}
    </Text>
  );
};

const SelectContent = ({ children }: { children: React.ReactNode }) => {
  const context = React.useContext(SelectContext);
  if (!context || !context.open) return null;

  return (
    <View style={styles.selectContent}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child) ? React.cloneElement(child as React.ReactElement<any>, {
          onSelect: () => context.setOpen(false)
        }) : child
      )}
    </View>
  );
};

const SelectItem = ({ value, children, onSelect }: { value: string; children: React.ReactNode; onSelect?: () => void }) => {
  const context = React.useContext(SelectContext);
  if (!context) return null;

  return (
    <TouchableOpacity
      style={styles.selectItem}
      onPress={() => {
        context.onValueChange(value);
        onSelect?.();
      }}
    >
      <Text style={styles.selectItemText}>{children}</Text>
    </TouchableOpacity>
  );
};

// Custom Switch component
const Switch = ({ checked, onCheckedChange, disabled, id }: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
}) => (
  <RNSwitch
    value={checked}
    onValueChange={disabled ? undefined : onCheckedChange}
    disabled={disabled}
    trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
    thumbColor={checked ? '#ffffff' : '#f3f4f6'}
  />
);

// Custom Alert Dialog
const AlertDialog = ({ children, open, onOpenChange }: {
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  if (!open) return null;

  return (
    <Modal visible={open} animationType="fade" transparent={true} onRequestClose={() => onOpenChange(false)}>
      <View style={styles.alertOverlay}>
        <View style={styles.alertContainer}>
          {React.Children.map(children, (child) =>
            React.isValidElement(child) ? React.cloneElement(child as React.ReactElement<any>, { onClose: () => onOpenChange(false) }) : child
          )}
        </View>
      </View>
    </Modal>
  );
};

const AlertDialogContent = ({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) => (
  <View style={styles.alertContent}>
    {children}
  </View>
);

const AlertDialogHeader = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.alertHeader}>
    {children}
  </View>
);

const AlertDialogTitle = ({ children }: { children: React.ReactNode }) => (
  <Text style={styles.alertTitle}>{children}</Text>
);

const AlertDialogDescription = ({ children }: { children: React.ReactNode }) => (
  <Text style={styles.alertDescription}>{children}</Text>
);

const AlertDialogFooter = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.alertFooter}>
    {children}
  </View>
);

const AlertDialogCancel = ({ children, onPress }: { children?: React.ReactNode; onPress?: () => void }) => (
  <TouchableOpacity style={[styles.alertButton, styles.cancelButton]} onPress={onPress}>
    <Text style={styles.cancelButtonText}>{children || 'Cancelar'}</Text>
  </TouchableOpacity>
);

const AlertDialogAction = ({ children, onPress, style }: { children?: React.ReactNode; onPress?: () => void; style?: any }) => (
  <TouchableOpacity style={[styles.alertButton, styles.actionButton, style]} onPress={onPress}>
    <Text style={styles.actionButtonText}>{children || 'Aceptar'}</Text>
  </TouchableOpacity>
);

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

type ProjectRole = 'scrum_master' | 'product_owner' | 'developer' | 'tester' | 'designer' | 'stakeholder';

interface UserPermissions {
  userId: string;
  role: ProjectRole;
  read: boolean;
  write: boolean;
  manage_project: boolean;
  manage_members: boolean;
  manage_permissions: boolean;
}

interface ManagePermissionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  currentUser: User;
  isAdmin: boolean;
  onPermissionsUpdated: () => void;
}

export function ManagePermissionsDialog({
  open,
  onOpenChange,
  projectId,
  currentUser,
  isAdmin,
  onPermissionsUpdated,
}: ManagePermissionsDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [projectMembers, setProjectMembers] = useState<User[]>([]);
  const [permissions, setPermissions] = useState<UserPermissions[]>([]);
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
  const [userToRemove, setUserToRemove] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    if (open) {
      fetchMembersAndPermissions();
    }
  }, [open, projectId]);

  const fetchMembersAndPermissions = async () => {
    try {
      setIsLoading(true);

      // Cargar datos en paralelo
      const [usersResponse, projectResponse, permissionsResponse] = await Promise.all([
        fetch(createApiUrl('/users')),
        fetch(createApiUrl(`/projects/${projectId}`)),
        fetch(createApiUrl(`/projectPermissions?projectId=${projectId}`))
      ]);

      if (!usersResponse.ok || !projectResponse.ok) {
        throw new Error('Error al cargar datos');
      }

      const [allUsers, project] = await Promise.all([
        usersResponse.json(),
        projectResponse.json()
      ]);

      // Filtrar miembros del proyecto
      const projectMembers = allUsers.filter((user: User) =>
        project.members.includes(user.id)
      );

      // Obtener permisos o crear por defecto
      let projectPermissions: UserPermissions[] = [];
      if (permissionsResponse.ok) {
        projectPermissions = await permissionsResponse.json();
      }

      if (projectPermissions.length === 0) {
        projectPermissions = projectMembers.map((member: User) => ({
          userId: member.id,
          role: 'developer' as ProjectRole,
          read: true,
          write: true,
          manage_project: false,
          manage_members: false,
          manage_permissions: false
        }));
      }

      setProjectMembers(projectMembers);
      setPermissions(projectPermissions);
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los permisos.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function para actualizar permisos de un usuario
  const updateUserPermissions = (userId: string, updates: Partial<UserPermissions>) => {
    setPermissions(prev =>
      prev.map(p => p.userId === userId ? { ...p, ...updates } : p)
    );
  };

  const updatePermission = (userId: string, permission: keyof Omit<UserPermissions, 'userId' | 'role'>, value: boolean) => {
    updateUserPermissions(userId, { [permission]: value });
  };

  const updateRole = (userId: string, role: ProjectRole) => {
    updateUserPermissions(userId, { role });
  };

  // Presets de permisos predefinidos
  const PERMISSION_PRESETS = {
    admin: { read: true, write: true, manage_project: true, manage_members: true, manage_permissions: true },
    manager: { read: true, write: true, manage_project: true, manage_members: true, manage_permissions: false },
    member: { read: true, write: true, manage_project: false, manage_members: false, manage_permissions: false },
    viewer: { read: true, write: false, manage_project: false, manage_members: false, manage_permissions: false }
  } as const;

  const setPermissionPreset = (userId: string, preset: keyof typeof PERMISSION_PRESETS) => {
    updateUserPermissions(userId, PERMISSION_PRESETS[preset]);
  };

  const getUserPermissions = (userId: string): UserPermissions | undefined => {
    return permissions.find(p => p.userId === userId);
  };

  const getPermissionLevel = (userPerms: UserPermissions) => {
    if (userPerms.manage_permissions) return { label: "Admin", color: "#fee2e2", textColor: "#dc2626" };
    if (userPerms.manage_project || userPerms.manage_members) return { label: "Manager", color: "#dbeafe", textColor: "#2563eb" };
    if (userPerms.write) return { label: "Miembro", color: "#dcfce7", textColor: "#16a34a" };
    return { label: "Visualizador", color: "#f3f4f6", textColor: "#6b7280" };
  };

  const getRoleLabel = (role: ProjectRole) => {
    const roleLabels: Record<ProjectRole, string> = {
      scrum_master: 'Scrum Master',
      product_owner: 'Product Owner',
      developer: 'Developer',
      tester: 'Tester',
      designer: 'Designer',
      stakeholder: 'Stakeholder'
    };
    return roleLabels[role] || role;
  };

  const handleRemoveMember = (userId: string, userName: string) => {
    if (userId === currentUser.id) {
      toast({
        title: "Acción no permitida",
        description: "No puedes eliminarte a ti mismo del proyecto",
        variant: "destructive",
      });
      return;
    }

    // Abrir diálogo de confirmación
    setUserToRemove({ id: userId, name: userName });
    setRemoveDialogOpen(true);
  };

  // Helper function para crear notificación de eliminación
  const createRemovalNotification = (userId: string, projectName: string) => ({
    id: `notif_removed_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    projectId,
    type: "member_removed",
    title: "Has sido removido del proyecto",
    message: `Has sido eliminado del proyecto "${projectName}" por ${currentUser.name}`,
    data: {
      projectId,
      projectName,
      removedBy: currentUser.id,
      removedByName: currentUser.name,
      changeType: "removed"
    },
    read: false,
    createdAt: new Date().toISOString(),
    deliveryStatus: "delivered"
  });

  const confirmRemoveMember = async () => {
    if (!userToRemove) return;

    const { id: userId, name: userName } = userToRemove;

    try {
      setIsLoading(true);
      setRemoveDialogOpen(false);

      // Obtener proyecto y permisos en paralelo
      const [projectRes, permsRes] = await Promise.all([
        fetch(createApiUrl(`/projects/${projectId}`)),
        fetch(createApiUrl(`/projectPermissions?projectId=${projectId}&userId=${userId}`))
      ]);

      const [project, userPerms] = await Promise.all([
        projectRes.json(),
        permsRes.json()
      ]);

      // Ejecutar operaciones de eliminación en paralelo
      const operations = [
        // Remover usuario del array de miembros
        fetch(createApiUrl(`/projects/${projectId}`), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            members: project.members.filter((id: string) => id !== userId)
          })
        }),
        // Crear notificación
        fetch(createApiUrl('/notifications'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(createRemovalNotification(userId, project.name))
        })
      ];

      // Eliminar permisos si existen
      if (userPerms.length > 0) {
        operations.push(
          fetch(createApiUrl(`/projectPermissions/${userPerms[0].id}`), {
            method: 'DELETE'
          })
        );
      }

      await Promise.all(operations);

      toast({
        title: "Miembro eliminado",
        description: `${userName} ha sido eliminado del proyecto`,
      });

      // Recargar la lista de miembros
      setUserToRemove(null);
      await fetchMembersAndPermissions();
      onPermissionsUpdated();
    } catch (error) {
      console.error('Error removing member:', error);
      toast({
        title: "Error",
        description: "No se pudo eliminar al miembro del proyecto",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function para guardar o actualizar permisos de un usuario
  const saveUserPermissions = async (perm: UserPermissions) => {
    const existingPermsResponse = await fetch(
      createApiUrl(`/projectPermissions?projectId=${projectId}&userId=${perm.userId}`)
    );
    const existingPerms = await existingPermsResponse.json();

    const permissionData = {
      projectId,
      userId: perm.userId,
      role: perm.role,
      read: perm.read,
      write: perm.write,
      manage_project: perm.manage_project,
      manage_members: perm.manage_members,
      manage_permissions: perm.manage_permissions
    };

    const url = existingPerms.length > 0
      ? createApiUrl(`/projectPermissions/${existingPerms[0].id}`)
      : createApiUrl('/projectPermissions');

    const method = existingPerms.length > 0 ? 'PATCH' : 'POST';

    return fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(permissionData)
    });
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);

      // Actualizar todos los permisos en paralelo
      await Promise.all(permissions.map(saveUserPermissions));

      toast({
        title: "Permisos actualizados",
        description: "Los cambios en permisos se han guardado correctamente.",
      });

      onPermissionsUpdated();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron actualizar los permisos.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredMembers = projectMembers.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <Modal visible={open} animationType="slide" onRequestClose={() => onOpenChange(false)}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Ionicons name="shield-outline" size={24} color="#3b82f6" />
              <Text style={styles.title}>Gestionar Permisos del Proyecto</Text>
            </View>
            <TouchableOpacity onPress={() => onOpenChange(false)} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <Text style={styles.description}>
            Configura los permisos de acceso para cada miembro del equipo.
          </Text>

          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={16} color="#6b7280" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar miembros..."
              value={searchTerm}
              onChangeText={setSearchTerm}
            />
          </View>

          <ScrollView style={styles.membersScrollView} showsVerticalScrollIndicator={false}>
            <View style={styles.membersContainer}>
              {filteredMembers.map((member) => {
                const userPerms = getUserPermissions(member.id);
                if (!userPerms) return null;

                const permissionLevel = getPermissionLevel(userPerms);
                const isCurrentUser = member.id === currentUser.id;

                return (
                  <Card key={member.id} style={styles.memberCard}>
                    <CardHeader>
                      <View style={styles.memberHeader}>
                        <View style={styles.memberInfo}>
                          <Avatar>
                            <AvatarImage source={member.avatar} />
                            <AvatarFallback>
                              {member.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <View style={styles.memberDetails}>
                            <View style={styles.memberNameRow}>
                              <CardTitle style={styles.memberName}>{member.name}</CardTitle>
                              {isCurrentUser && (
                                <Badge variant="outline" style={styles.currentUserBadge}>Tú</Badge>
                              )}
                              <Badge variant="secondary" style={styles.roleBadge}>
                                {getRoleLabel(userPerms.role)}
                              </Badge>
                            </View>
                            <CardDescription>{member.email}</CardDescription>
                          </View>
                        </View>
                        <View style={styles.memberActions}>
                          <Badge style={{ backgroundColor: permissionLevel.color }}>
                            <Text style={{ color: permissionLevel.textColor, fontSize: 12, fontWeight: '500' }}>
                              {permissionLevel.label}
                            </Text>
                          </Badge>
                          <Select
                            value=""
                            onValueChange={(value: string) =>
                              setPermissionPreset(member.id, value as 'admin' | 'manager' | 'member' | 'viewer')
                            }
                            disabled={isCurrentUser}
                          >
                            <SelectTrigger disabled={isCurrentUser}>
                              <SelectValue placeholder="Preset" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="manager">Manager</SelectItem>
                              <SelectItem value="member">Miembro</SelectItem>
                              <SelectItem value="viewer">Visualizador</SelectItem>
                            </SelectContent>
                          </Select>
                          {!isCurrentUser && (
                            <TouchableOpacity
                              style={styles.removeButton}
                              onPress={() => handleRemoveMember(member.id, member.name)}
                              disabled={isLoading}
                            >
                              <Ionicons name="person-remove-outline" size={16} color="#dc2626" />
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    </CardHeader>
                    <CardContent>
                      <View style={styles.permissionsSection}>
                        <Text style={styles.sectionLabel}>Rol en el Proyecto</Text>
                        <Select
                          value={userPerms.role}
                          onValueChange={(value: string) => updateRole(member.id, value as ProjectRole)}
                          disabled={isCurrentUser}
                        >
                          <SelectTrigger disabled={isCurrentUser}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="scrum_master">Scrum Master</SelectItem>
                            <SelectItem value="product_owner">Product Owner</SelectItem>
                            <SelectItem value="developer">Developer</SelectItem>
                            <SelectItem value="tester">Tester</SelectItem>
                            <SelectItem value="designer">Designer</SelectItem>
                            <SelectItem value="stakeholder">Stakeholder</SelectItem>
                          </SelectContent>
                        </Select>
                      </View>

                      <View style={styles.permissionsGrid}>
                        <View style={styles.permissionItem}>
                          <Text style={styles.permissionLabel}>Leer</Text>
                          <Switch
                            checked={userPerms.read}
                            onCheckedChange={(checked) => updatePermission(member.id, 'read', checked)}
                            disabled={isCurrentUser}
                          />
                        </View>
                        <View style={styles.permissionItem}>
                          <Text style={styles.permissionLabel}>Escribir</Text>
                          <Switch
                            checked={userPerms.write}
                            onCheckedChange={(checked) => updatePermission(member.id, 'write', checked)}
                            disabled={isCurrentUser}
                          />
                        </View>
                        <View style={styles.permissionItem}>
                          <Text style={styles.permissionLabel}>Gestionar Proyecto</Text>
                          <Switch
                            checked={userPerms.manage_project}
                            onCheckedChange={(checked) => updatePermission(member.id, 'manage_project', checked)}
                            disabled={isCurrentUser}
                          />
                        </View>
                        <View style={styles.permissionItem}>
                          <Text style={styles.permissionLabel}>Gestionar Miembros</Text>
                          <Switch
                            checked={userPerms.manage_members}
                            onCheckedChange={(checked) => updatePermission(member.id, 'manage_members', checked)}
                            disabled={isCurrentUser}
                          />
                        </View>
                        <View style={styles.permissionItem}>
                          <Text style={styles.permissionLabel}>Gestionar Permisos</Text>
                          <Switch
                            checked={userPerms.manage_permissions}
                            onCheckedChange={(checked) => updatePermission(member.id, 'manage_permissions', checked)}
                            disabled={isCurrentUser || !isAdmin}
                          />
                        </View>
                      </View>
                    </CardContent>
                  </Card>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => onOpenChange(false)}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.primaryButton, isLoading && styles.disabledButton]}
              onPress={handleSave}
              disabled={isLoading}
            >
              {isLoading ? (
                <View style={styles.buttonContent}>
                  <Ionicons name="reload-outline" size={16} color="#9ca3af" />
                  <Text style={styles.disabledButtonText}>Guardando...</Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <Ionicons name="checkmark-outline" size={16} color="#ffffff" />
                  <Text style={styles.primaryButtonText}>Guardar cambios</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Diálogo de confirmación para eliminar miembro */}
      <AlertDialog open={removeDialogOpen} onOpenChange={setRemoveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Estás seguro de que deseas eliminar a {userToRemove?.name} del proyecto?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El usuario será eliminado del proyecto y perderá todos sus permisos.
              Se le enviará una notificación informándole de la eliminación.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onPress={confirmRemoveMember}
              style={{ backgroundColor: '#dc2626' }}
            >
              <Text style={{ color: '#ffffff', fontWeight: '500' }}>Aceptar</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  card: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  searchIcon: {
    marginLeft: 12,
  },
  searchInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    marginLeft: 8,
  },
  membersScrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  membersContainer: {
    gap: 16,
    paddingBottom: 20,
  },
  memberCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    paddingBottom: 12,
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: '#3b82f6',
  },
  avatarFallback: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  avatarFallbackText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  memberDetails: {
    flex: 1,
  },
  memberNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  currentUserBadge: {
    borderColor: '#d1d5db',
  },
  roleBadge: {
    backgroundColor: '#f3f4f6',
  },
  memberActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeSecondary: {
    backgroundColor: '#f3f4f6',
  },
  badgeOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  badgeTextSecondary: {
    color: '#6b7280',
  },
  badgeTextOutline: {
    color: '#6b7280',
  },
  selectTrigger: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    padding: 8,
    backgroundColor: '#ffffff',
    minWidth: 120,
  },
  disabled: {
    backgroundColor: '#f9fafb',
    opacity: 0.6,
  },
  selectValue: {
    fontSize: 14,
    color: '#374151',
  },
  selectContent: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    marginTop: 4,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  selectItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  selectItemText: {
    fontSize: 14,
    color: '#374151',
  },
  removeButton: {
    padding: 8,
  },
  cardHeader: {
    // Container for card header
  },
  cardContent: {
    padding: 16,
    paddingTop: 0,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  permissionsSection: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  permissionsGrid: {
    gap: 12,
  },
  permissionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  permissionLabel: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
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
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  alertContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    width: '100%',
    maxWidth: 400,
  },
  alertContent: {
    padding: 20,
  },
  alertHeader: {
    marginBottom: 16,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  alertDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  alertFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  alertButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  actionButton: {
    backgroundColor: '#3b82f6',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
});