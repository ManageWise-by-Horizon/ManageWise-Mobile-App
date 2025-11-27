import React, { useState } from "react"
import { View, Text, TextInput, TouchableOpacity, Modal, FlatList, StyleSheet, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../../providers/AuthProvider"
import { useNotifications } from "../../hooks/use-notifications"
import { useToast } from "../../hooks/use-toast"
import { createApiUrl } from "../../../infrastructure/services/api-config"
import { apiRequestJson } from "../../../infrastructure/services/api-config"

interface AppHeaderProps {
  onNavigateToNotifications?: () => void
}

export function AppHeader({ onNavigateToNotifications }: AppHeaderProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    isLoading
  } = useNotifications()

  const [showNotifications, setShowNotifications] = useState(false)
  const [searchText, setSearchText] = useState("")

  // Obtener las últimas 5 notificaciones para mostrar en el modal
  const recentNotifications = notifications.slice(0, 5)

  const handleNotificationClick = async (notificationId: string) => {
    await markAsRead(notificationId)
  }

  const handleMarkAllAsRead = async () => {
    await markAllAsRead()
  }

  // Función para aceptar invitación
  const handleAcceptInvitation = async (notificationId: string, projectId: string) => {
    if (!user) {
      toast({
        title: "Error",
        description: "Debes estar autenticado para aceptar invitaciones",
        variant: "destructive",
      })
      return
    }

    try {
      // Obtener el proyecto actual
      const project: any = await apiRequestJson(createApiUrl(`/projects/${projectId}`))

      // Verificar si el usuario ya es miembro
      if (project.members.includes(user.id)) {
        toast({
          title: "Ya eres miembro",
          description: "Ya perteneces a este proyecto",
          variant: "destructive",
        })
        return
      }

      // Agregar usuario al proyecto
      const updatedMembers = [...project.members, user.id]
      await apiRequestJson(createApiUrl(`/projects/${projectId}`), {
        method: "PATCH",
        body: JSON.stringify({ members: updatedMembers }),
      })

      // Marcar notificación como leída
      await markAsRead(notificationId)

      // Actualizar el estado de la invitación si existe
      const invitations: any = await apiRequestJson(createApiUrl(`/projectInvitations?projectId=${projectId}&email=${user.email}`))
      if (invitations.length > 0) {
        await apiRequestJson(createApiUrl(`/projectInvitations/${invitations[0].id}`), {
          method: "PATCH",
          body: JSON.stringify({ status: "accepted" }),
        })
      }

      // Crear notificación de confirmación para el que invitó
      const notification = notifications.find(n => n.id === notificationId)
      if (notification?.data?.invitedBy) {
        const confirmationNotification = {
          id: `notif_accept_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: notification.data.invitedBy,
          projectId,
          type: "invitation_accepted",
          title: "Invitación aceptada",
          message: `${user.name} ha aceptado tu invitación al proyecto "${notification.data.projectName}"`,
          data: {
            projectId,
            projectName: notification.data.projectName,
            acceptedBy: user.id,
            changeType: "accepted"
          },
          read: false,
          createdAt: new Date().toISOString(),
          deliveryStatus: "delivered"
        }

        await apiRequestJson(createApiUrl('/notifications'), {
          method: "POST",
          body: JSON.stringify(confirmationNotification),
        })
      }

    } catch (error) {
      console.error("Error accepting invitation:", error)
      throw error
    }
  }

  // Función para rechazar invitación
  const handleDeclineInvitation = async (notificationId: string, invitationId?: string) => {
    if (!user) {
      toast({
        title: "Error",
        description: "Debes estar autenticado para rechazar invitaciones",
        variant: "destructive",
      })
      return
    }

    try {
      // Marcar notificación como leída
      await markAsRead(notificationId)

      // Actualizar el estado de la invitación si existe
      if (invitationId) {
        await apiRequestJson(createApiUrl(`/projectInvitations/${invitationId}`), {
          method: "PATCH",
          body: JSON.stringify({ status: "declined" }),
        })
      } else {
        // Buscar invitación por email del usuario y projectId
        const notification = notifications.find(n => n.id === notificationId)
        if (notification?.data?.projectId) {
          const invitations: any = await apiRequestJson(createApiUrl(`/projectInvitations?projectId=${notification.data.projectId}&email=${user.email}`))
          if (invitations.length > 0) {
            await apiRequestJson(createApiUrl(`/projectInvitations/${invitations[0].id}`), {
              method: "PATCH",
              body: JSON.stringify({ status: "declined" }),
            })
          }
        }
      }

      // Crear notificación de confirmación para el que invitó
      const notification = notifications.find(n => n.id === notificationId)
      if (notification?.data?.invitedBy) {
        const confirmationNotification = {
          id: `notif_decline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: notification.data.invitedBy,
          projectId: notification.data.projectId,
          type: "invitation_declined",
          title: "Invitación rechazada",
          message: `${user.name} ha rechazado tu invitación al proyecto "${notification.data.projectName}"`,
          data: {
            projectId: notification.data.projectId,
            projectName: notification.data.projectName,
            declinedBy: user.id,
            changeType: "declined"
          },
          read: false,
          createdAt: new Date().toISOString(),
          deliveryStatus: "delivered"
        }

        await apiRequestJson(createApiUrl('/notifications'), {
          method: "POST",
          body: JSON.stringify(confirmationNotification),
        })
      }

    } catch (error) {
      console.error("Error declining invitation:", error)
      throw error
    }
  }

  // Función para obtener el icono y color de cada tipo de notificación
  const getNotificationIconAndColor = (type: string) => {
    switch (type) {
      case 'task_assigned':
        return {
          icon: 'checkmark-circle',
          color: '#007bff',
          bgColor: '#e7f3ff'
        }
      case 'task_commented':
        return {
          icon: 'chatbubble',
          color: '#ff9500',
          bgColor: '#fff5e7'
        }
      case 'task_status_changed':
        return {
          icon: 'checkmark-circle',
          color: '#28a745',
          bgColor: '#e8f5e8'
        }
      case 'task_priority_changed':
        return {
          icon: 'warning',
          color: '#ffc107',
          bgColor: '#fffbe7'
        }
      case 'project_invitation':
      case 'email_invitation':
        return {
          icon: 'person-add',
          color: '#17a2b8',
          bgColor: '#e7f8ff'
        }
      case 'invitation_accepted':
        return {
          icon: 'checkmark-circle',
          color: '#28a745',
          bgColor: '#e8f5e8'
        }
      case 'invitation_declined':
        return {
          icon: 'close-circle',
          color: '#dc3545',
          bgColor: '#fceaea'
        }
      case 'project_role_changed':
        return {
          icon: 'shield',
          color: '#6f42c1',
          bgColor: '#f3e7ff'
        }
      case 'sprint_completed':
        return {
          icon: 'trophy',
          color: '#e83e8c',
          bgColor: '#fce7f3'
        }
      case 'okr_updated':
      case 'okr_created':
        return {
          icon: 'target',
          color: '#6f42c1',
          bgColor: '#f3e7ff'
        }
      case 'member_added':
      case 'member_removed':
        return {
          icon: 'people',
          color: '#20c997',
          bgColor: '#e7fff8'
        }
      case 'project_updated':
        return {
          icon: 'calendar',
          color: '#6c757d',
          bgColor: '#f8f9fa'
        }
      default:
        return {
          icon: 'notifications',
          color: '#6c757d',
          bgColor: '#f8f9fa'
        }
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return 'ahora'
    if (diffMins < 60) return `hace ${diffMins}m`
    if (diffHours < 24) return `hace ${diffHours}h`
    return `hace ${diffDays}d`
  }

  const renderNotificationItem = ({ item }: { item: any }) => {
    const { icon, color, bgColor } = getNotificationIconAndColor(item.type)

    if (item.type === 'project_invitation' || item.type === 'email_invitation') {
      return (
        <View style={styles.invitationItem}>
          <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
            <Ionicons name={icon as any} size={16} color={color} />
          </View>
          <View style={styles.invitationContent}>
            <Text style={styles.invitationTitle}>{item.title}</Text>
            <Text style={styles.invitationMessage}>{item.message}</Text>
            <View style={styles.invitationActions}>
              <TouchableOpacity
                onPress={() => handleAcceptInvitation(item.id, item.data?.projectId)}
                style={styles.acceptButton}
              >
                <Text style={styles.acceptButtonText}>Aceptar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDeclineInvitation(item.id)}
                style={styles.declineButton}
              >
                <Text style={styles.declineButtonText}>Rechazar</Text>
              </TouchableOpacity>
            </View>
          </View>
          {!item.read && <View style={styles.unreadDot} />}
        </View>
      )
    }

    return (
      <TouchableOpacity
        style={[styles.notificationItem, !item.read && styles.unreadItem]}
        onPress={() => handleNotificationClick(item.id)}
      >
        <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
          <Ionicons name={icon as any} size={16} color={color} />
        </View>
        <View style={styles.notificationContent}>
          <View style={styles.notificationHeader}>
            <Text style={styles.notificationTitle}>{item.title}</Text>
            {!item.read && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notificationMessage}>{item.message}</Text>
          <Text style={styles.notificationTime}>{formatTimeAgo(item.createdAt)}</Text>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.header}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar..."
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Spacer */}
      <View style={styles.spacer} />

      {/* Notifications */}
      <TouchableOpacity
        style={styles.notificationButton}
        onPress={() => setShowNotifications(true)}
      >
        <Ionicons name="notifications" size={24} color="#666" />
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {unreadCount > 99 ? '99+' : unreadCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Notifications Modal */}
      <Modal
        visible={showNotifications}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowNotifications(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notificaciones</Text>
              {unreadCount > 0 && (
                <TouchableOpacity onPress={handleMarkAllAsRead}>
                  <Text style={styles.markAllText}>Marcar todas como leídas</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => setShowNotifications(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {isLoading ? (
              <View style={styles.loading}>
                <Text style={styles.loadingText}>Cargando notificaciones...</Text>
              </View>
            ) : !user ? (
              <View style={styles.loading}>
                <Text style={styles.loadingText}>Iniciando sesión...</Text>
              </View>
            ) : recentNotifications.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No hay notificaciones</Text>
              </View>
            ) : (
              <>
                <Text style={styles.countText}>
                  Mostrando {recentNotifications.length} de {notifications.length} notificaciones
                </Text>
                <FlatList
                  data={recentNotifications}
                  renderItem={renderNotificationItem}
                  keyExtractor={(item) => item.id}
                  showsVerticalScrollIndicator={false}
                />
                {onNavigateToNotifications && (
                  <TouchableOpacity
                    style={styles.viewAllButton}
                    onPress={() => {
                      setShowNotifications(false)
                      onNavigateToNotifications()
                    }}
                  >
                    <Text style={styles.viewAllText}>Ver todas las notificaciones</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    flex: 1,
    maxWidth: 300,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  spacer: {
    flex: 1,
  },
  notificationButton: {
    padding: 8,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#dc3545',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  markAllText: {
    color: '#007bff',
    fontSize: 14,
  },
  loading: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  empty: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  countText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  unreadItem: {
    backgroundColor: '#f8f9fa',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007bff',
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: '#999',
  },
  invitationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#f8f9fa',
  },
  invitationContent: {
    flex: 1,
  },
  invitationTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  invitationMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  invitationActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  declineButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  declineButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  viewAllButton: {
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  viewAllText: {
    color: '#007bff',
    fontSize: 16,
  },
})