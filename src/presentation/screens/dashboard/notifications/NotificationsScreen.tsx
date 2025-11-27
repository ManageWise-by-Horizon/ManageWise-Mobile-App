import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Ionicons } from '@expo/vector-icons';
import { useNotifications } from '../../../hooks/use-notifications';
import { InvitationNotification } from '../../../components/notifications/invitation-notification';
import { Notification, NotificationType } from '../../../../domain/notifications/notification.types';
import { createApiUrl } from '../../../../infrastructure/services/api-config';

const NotificationsScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const {
    notifications,
    stats,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    retryFailedNotifications,
    refreshNotifications
  } = useNotifications();

  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'errors'>('all');
  const [typeFilter, setTypeFilter] = useState<NotificationType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'read' | 'unread'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Handle invitation acceptance
  const handleAcceptInvitation = async (notificationId: string, projectId: string) => {
    if (!user) {
      Alert.alert('Error', 'Debes estar autenticado para aceptar invitaciones');
      return;
    }

    try {
      // Get project and permissions in parallel
      const [projectRes, existingPermsRes] = await Promise.all([
        fetch(createApiUrl(`/projects/${projectId}`)),
        fetch(createApiUrl(`/projectPermissions?projectId=${projectId}&userId=${user.id}`))
      ]);

      const [project, existingPerms] = await Promise.all([
        projectRes.json(),
        existingPermsRes.json()
      ]);

      // Check if user is already a member
      const isAlreadyMember = project.members.includes(user.id);

      if (isAlreadyMember && existingPerms.length > 0) {
        Alert.alert('Ya eres miembro', 'Ya perteneces a este proyecto');
        return;
      }

      // Prepare parallel operations
      const operations = [];

      // Add user to project if not already
      if (!isAlreadyMember) {
        const updatedMembers = [...project.members, user.id];
        operations.push(
          fetch(createApiUrl(`/projects/${projectId}`), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ members: updatedMembers }),
          })
        );
      }

      // Create default permissions if none exist
      if (existingPerms.length === 0) {
        const defaultPermission = {
          id: `perm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          projectId,
          userId: user.id,
          role: 'developer',
          read: true,
          write: true,
          manage_project: false,
          manage_members: false,
          manage_permissions: false
        };

        operations.push(
          fetch(createApiUrl('/projectPermissions'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(defaultPermission),
          })
        );
      }

      // Mark notification as read
      operations.push(markAsRead(notificationId));

      // Search for invitation to update
      operations.push(
        fetch(createApiUrl(`/projectInvitations?projectId=${projectId}&email=${user.email}`))
      );

      // Execute all operations in parallel
      const results = await Promise.all(operations);

      // Update invitation status if exists (last response is invitation search)
      const invitationsRes = results[results.length - 1] as Response;
      const invitations = await invitationsRes.json();
      if (invitations.length > 0) {
        await fetch(createApiUrl(`/projectInvitations/${invitations[0].id}`), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'accepted' }),
        });
      }

      // Create confirmation notification for the inviter
      const notification = notifications.find(n => n.id === notificationId);
      if (notification?.data?.invitedBy) {
        const confirmationNotification = {
          id: `notif_accept_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: notification.data.invitedBy,
          projectId,
          type: 'invitation_accepted',
          title: 'Invitación aceptada',
          message: `${user.name} ha aceptado tu invitación al proyecto "${notification.data.projectName}"`,
          data: {
            projectId,
            projectName: notification.data.projectName,
            acceptedBy: user.id,
            acceptedByName: user.name,
            changeType: 'accepted'
          },
          read: false,
          createdAt: new Date().toISOString(),
          deliveryStatus: 'delivered'
        };

        await fetch(createApiUrl('/notifications'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(confirmationNotification),
        });
      }

      // Remove the accepted invitation notification (no longer needed)
      await deleteNotification(notificationId);

    } catch (error) {
      console.error('Error accepting invitation:', error);
      throw error;
    }
  };

  // Handle invitation decline
  const handleDeclineInvitation = async (notificationId: string, invitationId?: string) => {
    if (!user) {
      Alert.alert('Error', 'Debes estar autenticado para rechazar invitaciones');
      return;
    }

    try {
      // Get notification before deleting
      const notification = notifications.find(n => n.id === notificationId);

      // Update invitation status if exists
      if (invitationId) {
        await fetch(createApiUrl(`/projectInvitations/${invitationId}`), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'declined' }),
        });
      } else {
        // Search for invitation by user email and projectId
        if (notification?.data?.projectId) {
          const invitationsRes = await fetch(createApiUrl(`/projectInvitations?projectId=${notification.data.projectId}&email=${user.email}`));
          const invitations = await invitationsRes.json();
          if (invitations.length > 0) {
            await fetch(createApiUrl(`/projectInvitations/${invitations[0].id}`), {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'declined' }),
            });
          }
        }
      }

      // Create confirmation notification for the inviter
      if (notification?.data?.invitedBy) {
        const confirmationNotification = {
          id: `notif_decline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: notification.data.invitedBy,
          projectId: notification.data.projectId,
          type: 'invitation_declined',
          title: 'Invitación rechazada',
          message: `${user.name} ha rechazado tu invitación al proyecto "${notification.data.projectName}"`,
          data: {
            projectId: notification.data.projectId,
            projectName: notification.data.projectName,
            declinedBy: user.id,
            declinedByName: user.name,
            changeType: 'declined'
          },
          read: false,
          createdAt: new Date().toISOString(),
          deliveryStatus: 'delivered'
        };

        await fetch(createApiUrl('/notifications'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(confirmationNotification),
        });
      }

      // Remove the declined invitation notification (no longer needed)
      await deleteNotification(notificationId);

    } catch (error) {
      console.error('Error declining invitation:', error);
      throw error;
    }
  };

  // Filter notifications based on active filters
  useEffect(() => {
    let filtered = notifications;

    // Filter by tab
    if (activeTab === 'unread') {
      filtered = filtered.filter(n => !n.read);
    } else if (activeTab === 'errors') {
      filtered = filtered.filter(n => n.type === 'system_error' || n.deliveryStatus === 'failed');
    }

    // Filter by type
    if (typeFilter !== 'all') {
      filtered = filtered.filter(n => n.type === typeFilter);
    }

    // Filter by read status
    if (statusFilter === 'read') {
      filtered = filtered.filter(n => n.read);
    } else if (statusFilter === 'unread') {
      filtered = filtered.filter(n => !n.read);
    }

    // Filter by search
    if (searchTerm) {
      filtered = filtered.filter(n =>
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredNotifications(filtered);
  }, [notifications, activeTab, typeFilter, statusFilter, searchTerm]);

  const getNotificationIcon = (type: NotificationType, deliveryStatus?: string) => {
    if (deliveryStatus === 'failed') {
      return 'alert-circle';
    }

    switch (type) {
      case 'system_error':
        return 'alert-circle';
      case 'system_recovery':
        return 'checkmark-circle';
      case 'task_updated':
      case 'task_assigned':
      case 'task_completed':
      case 'task_status_changed':
      case 'task_priority_changed':
        return 'checkmark-circle';
      case 'task_commented':
        return 'chatbubble';
      case 'okr_updated':
      case 'okr_created':
        return 'bulb';
      case 'project_invitation':
        return 'person-add';
      case 'project_role_changed':
      case 'member_role_updated':
        return 'shield';
      case 'project_updated':
      case 'project_status_changed':
        return 'folder';
      default:
        return 'notifications';
    }
  };

  const getNotificationIconColor = (type: NotificationType, deliveryStatus?: string) => {
    if (deliveryStatus === 'failed') {
      return '#dc2626';
    }

    switch (type) {
      case 'system_error':
        return '#dc2626';
      case 'system_recovery':
        return '#10b981';
      case 'task_updated':
      case 'task_assigned':
      case 'task_completed':
      case 'task_status_changed':
      case 'task_priority_changed':
        return '#2563eb';
      case 'task_commented':
        return '#f59e0b';
      case 'okr_updated':
      case 'okr_created':
        return '#8b5cf6';
      case 'project_invitation':
        return '#17a2b8';
      case 'project_role_changed':
      case 'member_role_updated':
        return '#6366f1';
      case 'project_updated':
      case 'project_status_changed':
        return '#06b6d4';
      default:
        return '#6b7280';
    }
  };

  const getNotificationTypeLabel = (type: NotificationType) => {
    const labels: Record<NotificationType, string> = {
      'task_updated': 'Tarea Actualizada',
      'task_assigned': 'Tarea Asignada',
      'task_completed': 'Tarea Completada',
      'task_created': 'Tarea Creada',
      'task_commented': 'Comentario en Tarea',
      'task_status_changed': 'Estado de Tarea',
      'task_priority_changed': 'Prioridad de Tarea',
      'okr_updated': 'OKR Actualizado',
      'okr_created': 'OKR Creado',
      'okr_completed': 'OKR Completado',
      'project_updated': 'Proyecto Actualizado',
      'project_deleted': 'Proyecto Eliminado',
      'project_status_changed': 'Estado de Proyecto',
      'project_invitation': 'Invitación a Proyecto',
      'email_invitation': 'Invitación por Email',
      'invitation_accepted': 'Invitación Aceptada',
      'invitation_declined': 'Invitación Rechazada',
      'project_role_changed': 'Cambio de Rol',
      'sprint_created': 'Sprint Creado',
      'sprint_completed': 'Sprint Completado',
      'member_added': 'Miembro Agregado',
      'member_removed': 'Miembro Removido',
      'member_role_updated': 'Rol de Miembro',
      'system_error': 'Error del Sistema',
      'system_recovery': 'Recuperación del Sistema'
    };
    return labels[type] || type;
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'ahora';
    if (diffMins < 60) return `hace ${diffMins}m`;
    if (diffHours < 24) return `hace ${diffHours}h`;
    return `hace ${diffDays}d`;
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markAsRead(notificationId);
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleDelete = async (notificationId: string) => {
    try {
      await deleteNotification(notificationId);
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const renderNotificationItem = ({ item }: { item: Notification }) => {
    // Use specialized component for invitations
    if (item.type === 'project_invitation' || item.type === 'email_invitation') {
      return (
        <InvitationNotification
          key={item.id}
          notification={item}
          onAccept={handleAcceptInvitation}
          onDecline={handleDeclineInvitation}
          onMarkAsRead={markAsRead}
          compact={false}
        />
      );
    }

    // Normal rendering for other notification types
    return (
      <View style={[
        !item.read && styles.unreadCard,
        item.deliveryStatus === 'failed' && styles.failedCard,
      ].filter(Boolean)}>
        <Card style={styles.notificationCard}>
        <CardContent style={styles.notificationContent}>
          <View style={styles.notificationHeader}>
            <View style={styles.iconAndContent}>
              <Ionicons
                name={getNotificationIcon(item.type, item.deliveryStatus)}
                size={20}
                color={getNotificationIconColor(item.type, item.deliveryStatus)}
                style={styles.notificationIcon}
              />
              <View style={styles.notificationText}>
                <View style={styles.titleRow}>
                  <Text style={[styles.notificationTitle, !item.read && styles.unreadTitle]}>
                    {item.title}
                  </Text>
                  {!item.read && <View style={styles.unreadDot} />}
                </View>
                <Badge variant="outline" style={styles.typeBadge}>
                  {getNotificationTypeLabel(item.type)}
                </Badge>
                {item.deliveryStatus === 'failed' && (
                  <Badge variant="destructive" style={styles.errorBadge}>
                    Fallo de entrega
                  </Badge>
                )}
                {item.retryCount && item.retryCount > 0 && (
                  <Badge variant="secondary" style={styles.retryBadge}>
                    Reintentos: {item.retryCount}
                  </Badge>
                )}
              </View>
            </View>
            <View style={styles.notificationActions}>
              {!item.read && (
                <TouchableOpacity
                  onPress={() => handleMarkAsRead(item.id)}
                  style={styles.actionButton}
                >
                  <Ionicons name="checkmark-circle" size={20} color="#2563eb" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                style={styles.actionButton}
              >
                <Ionicons name="trash" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.notificationMessage}>
            {item.message}
          </Text>

          <View style={styles.notificationFooter}>
            <Text style={styles.notificationTime}>
              {formatTimeAgo(item.createdAt)}
            </Text>
            {item.readAt && (
              <Text style={styles.readTime}>
                Leída: {formatTimeAgo(item.readAt)}
              </Text>
            )}
            {item.failureReason && (
              <Text style={styles.errorReason}>
                Error: {item.failureReason}
              </Text>
            )}
          </View>
        </CardContent>
      </Card>
      </View>
    );
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.authMessage}>
            Debes iniciar sesión para ver las notificaciones
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Notificaciones</Text>
            <Text style={styles.headerSubtitle}>
              Gestiona todas tus notificaciones y alertas del sistema
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Button
              variant="outline"
              size="sm"
              onPress={retryFailedNotifications}
              style={styles.headerButton}
            >
              <Ionicons name="refresh" size={16} />
              Reintentar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onPress={refreshNotifications}
              style={styles.headerButton}
            >
              <Ionicons name="refresh" size={16} />
              Actualizar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onPress={() => markAllAsRead()}
              style={styles.headerButton}
            >
              <Ionicons name="checkmark-circle" size={16} />
              Marcar todas
            </Button>
          </View>
        </View>

        {/* Stats Cards */}
        {stats && (
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <CardContent style={styles.statContent}>
                <Text style={styles.statNumber}>{stats.total}</Text>
                <Text style={styles.statLabel}>Total</Text>
                <Ionicons name="notifications" size={20} color="#6b7280" />
              </CardContent>
            </Card>
            <Card style={styles.statCard}>
              <CardContent style={styles.statContent}>
                <Text style={[styles.statNumber, styles.unreadStat]}>{stats.unread}</Text>
                <Text style={styles.statLabel}>Sin leer</Text>
                <Ionicons name="time" size={20} color="#f59e0b" />
              </CardContent>
            </Card>
            <Card style={styles.statCard}>
              <CardContent style={styles.statContent}>
                <Text style={[styles.statNumber, styles.errorStat]}>
                  {notifications.filter(n => n.type === 'system_error' || n.deliveryStatus === 'failed').length}
                </Text>
                <Text style={styles.statLabel}>Errores</Text>
                <Ionicons name="alert-circle" size={20} color="#dc2626" />
              </CardContent>
            </Card>
            <Card style={styles.statCard}>
              <CardContent style={styles.statContent}>
                <Text style={[styles.statNumber, styles.recoveryStat]}>
                  {notifications.filter(n => n.type === 'system_recovery').length}
                </Text>
                <Text style={styles.statLabel}>Recuperadas</Text>
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              </CardContent>
            </Card>
          </View>
        )}

        {/* Filters */}
        <Card style={styles.filtersCard}>
          <CardHeader>
            <CardTitle style={styles.filtersTitle}>Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <TouchableOpacity
              onPress={() => setShowFilters(!showFilters)}
              style={styles.filterToggle}
            >
              <Ionicons name="filter" size={16} color="#6b7280" />
              <Text style={styles.filterToggleText}>
                {showFilters ? 'Ocultar filtros' : 'Mostrar filtros'}
              </Text>
              <Ionicons
                name={showFilters ? 'chevron-up' : 'chevron-down'}
                size={16}
                color="#6b7280"
              />
            </TouchableOpacity>

            {showFilters && (
              <View style={styles.filtersContent}>
                <View style={styles.filterRow}>
                  <Text style={styles.filterLabel}>Tipo:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeFilterScroll}>
                    <TouchableOpacity
                      style={[styles.filterChip, typeFilter === 'all' && styles.activeFilterChip]}
                      onPress={() => setTypeFilter('all')}
                    >
                      <Text style={[styles.filterChipText, typeFilter === 'all' && styles.activeFilterChipText]}>
                        Todos
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.filterChip, typeFilter === 'task_assigned' && styles.activeFilterChip]}
                      onPress={() => setTypeFilter('task_assigned')}
                    >
                      <Text style={[styles.filterChipText, typeFilter === 'task_assigned' && styles.activeFilterChipText]}>
                        Tareas
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.filterChip, typeFilter === 'project_invitation' && styles.activeFilterChip]}
                      onPress={() => setTypeFilter('project_invitation')}
                    >
                      <Text style={[styles.filterChipText, typeFilter === 'project_invitation' && styles.activeFilterChipText]}>
                        Invitaciones
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.filterChip, typeFilter === 'system_error' && styles.activeFilterChip]}
                      onPress={() => setTypeFilter('system_error')}
                    >
                      <Text style={[styles.filterChipText, typeFilter === 'system_error' && styles.activeFilterChipText]}>
                        Errores
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>

                <View style={styles.filterRow}>
                  <Text style={styles.filterLabel}>Estado:</Text>
                  <View style={styles.statusFilterRow}>
                    <TouchableOpacity
                      style={[styles.filterChip, statusFilter === 'all' && styles.activeFilterChip]}
                      onPress={() => setStatusFilter('all')}
                    >
                      <Text style={[styles.filterChipText, statusFilter === 'all' && styles.activeFilterChipText]}>
                        Todas
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.filterChip, statusFilter === 'read' && styles.activeFilterChip]}
                      onPress={() => setStatusFilter('read')}
                    >
                      <Text style={[styles.filterChipText, statusFilter === 'read' && styles.activeFilterChipText]}>
                        Leídas
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.filterChip, statusFilter === 'unread' && styles.activeFilterChip]}
                      onPress={() => setStatusFilter('unread')}
                    >
                      <Text style={[styles.filterChipText, statusFilter === 'unread' && styles.activeFilterChipText]}>
                        Sin leer
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.searchRow}>
                  <Ionicons name="search" size={16} color="#6b7280" />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Buscar notificaciones..."
                    value={searchTerm}
                    onChangeText={setSearchTerm}
                  />
                </View>
              </View>
            )}
          </CardContent>
        </Card>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'all' && styles.activeTab]}
            onPress={() => setActiveTab('all')}
          >
            <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
              Todas ({notifications.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'unread' && styles.activeTab]}
            onPress={() => setActiveTab('unread')}
          >
            <Text style={[styles.tabText, activeTab === 'unread' && styles.activeTabText]}>
              Sin leer ({notifications.filter(n => !n.read).length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'errors' && styles.activeTab]}
            onPress={() => setActiveTab('errors')}
          >
            <Text style={[styles.tabText, activeTab === 'errors' && styles.activeTabText]}>
              Errores ({notifications.filter(n => n.type === 'system_error' || n.deliveryStatus === 'failed').length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Notifications List */}
        <View style={styles.notificationsContainer}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#3b82f6" />
              <Text style={styles.loadingText}>Cargando notificaciones...</Text>
            </View>
          ) : filteredNotifications.length === 0 ? (
            <Card style={styles.emptyCard}>
              <CardContent style={styles.emptyContent}>
                <Ionicons name="notifications-off" size={48} color="#d1d5db" />
                <Text style={styles.emptyText}>No hay notificaciones que mostrar</Text>
              </CardContent>
            </Card>
          ) : (
            <FlatList
              data={filteredNotifications}
              renderItem={renderNotificationItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.notificationsList}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  authMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  header: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerContent: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerButton: {
    marginHorizontal: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 10,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  unreadStat: {
    color: '#f59e0b',
  },
  errorStat: {
    color: '#dc2626',
  },
  recoveryStat: {
    color: '#10b981',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  filtersCard: {
    margin: 20,
    marginTop: 0,
  },
  filtersTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  filterToggleText: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
    marginLeft: 8,
  },
  filtersContent: {
    marginTop: 16,
  },
  filterRow: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  typeFilterScroll: {
    marginHorizontal: -4,
  },
  statusFilterRow: {
    flexDirection: 'row',
  },
  filterChip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginHorizontal: 4,
  },
  activeFilterChip: {
    backgroundColor: '#3b82f6',
  },
  filterChipText: {
    fontSize: 14,
    color: '#374151',
  },
  activeFilterChipText: {
    color: '#ffffff',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
    marginLeft: 8,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginTop: 0,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  activeTab: {
    backgroundColor: '#3b82f6',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  activeTabText: {
    color: '#ffffff',
  },
  notificationsContainer: {
    padding: 20,
    paddingTop: 0,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 12,
  },
  emptyCard: {
    marginTop: 20,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 12,
  },
  notificationsList: {
    paddingBottom: 20,
  },
  notificationCard: {
    marginBottom: 12,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
    backgroundColor: '#f0f9ff',
  },
  failedCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  notificationContent: {
    padding: 16,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  iconAndContent: {
    flexDirection: 'row',
    flex: 1,
  },
  notificationIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  notificationText: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  unreadTitle: {
    fontWeight: 'bold',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
    marginLeft: 8,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  errorBadge: {
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  retryBadge: {
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  notificationActions: {
    flexDirection: 'row',
    marginLeft: 12,
  },
  actionButton: {
    padding: 4,
    marginLeft: 8,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 8,
    lineHeight: 20,
  },
  notificationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  readTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  errorReason: {
    fontSize: 12,
    color: '#dc2626',
    flex: 1,
    textAlign: 'right',
  },
});

export default NotificationsScreen;