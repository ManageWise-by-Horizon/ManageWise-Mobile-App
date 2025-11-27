import React, { useState } from "react"
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useToast } from "../../hooks/use-toast"

interface InvitationNotificationProps {
  notification: {
    id: string
    title: string
    message: string
    data: {
      projectId?: string
      projectName?: string
      invitationId?: string
      invitedBy?: string
      invitedByName?: string
      email?: string
      changeType?: string
    }
    read: boolean
    createdAt: string
  }
  onAccept?: (notificationId: string, projectId: string) => Promise<void>
  onDecline?: (notificationId: string, invitationId?: string) => Promise<void>
  onMarkAsRead?: (notificationId: string) => Promise<void>
  compact?: boolean
}

export function InvitationNotification({
  notification,
  onAccept,
  onDecline,
  onMarkAsRead,
  compact = false
}: InvitationNotificationProps) {
  const { toast } = useToast()
  const [isProcessing, setIsProcessing] = useState(false)
  const [hasResponded, setHasResponded] = useState(false)

  const handleAccept = async () => {
    if (!onAccept || hasResponded || !notification.data.projectId) return

    setIsProcessing(true)
    try {
      await onAccept(notification.id, notification.data.projectId)
      setHasResponded(true)
      toast({
        title: "Invitación aceptada",
        description: `Te has unido al proyecto "${notification.data.projectName || 'desconocido'}"`,
      })
    } catch (error) {
      console.error("Error accepting invitation:", error)
      toast({
        title: "Error",
        description: "No se pudo aceptar la invitación. Intenta nuevamente.",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDecline = async () => {
    if (!onDecline || hasResponded) return

    setIsProcessing(true)
    try {
      await onDecline(notification.id, notification.data.invitationId)
      setHasResponded(true)
      toast({
        title: "Invitación rechazada",
        description: "Has rechazado la invitación al proyecto",
      })
    } catch (error) {
      console.error("Error declining invitation:", error)
      toast({
        title: "Error",
        description: "No se pudo rechazar la invitación. Intenta nuevamente.",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleMarkAsRead = async () => {
    if (!onMarkAsRead) return
    await onMarkAsRead(notification.id)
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

  const isEmailInvitation = notification.data.email !== undefined
  const isProjectInvitation = notification.data.changeType === "invited"
  const canShowActions = notification.data.projectId && notification.data.projectName

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactContainer, !notification.read && styles.unreadCompact]}
        onPress={handleMarkAsRead}
        activeOpacity={0.7}
      >
        <View style={styles.iconContainer}>
          <Ionicons name="person-add" size={16} color="#17a2b8" />
        </View>

        <View style={styles.compactContent}>
          <View style={styles.compactHeader}>
            <Text style={styles.compactTitle} numberOfLines={1}>
              {notification.title}
            </Text>
            {!notification.read && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.compactMessage} numberOfLines={2}>
            {notification.data.invitedByName || 'Un usuario'} te ha invitado al proyecto "{notification.data.projectName || 'Proyecto desconocido'}"
          </Text>
          {notification.message && !notification.message.includes("te ha invitado") && !notification.message.includes("Te invitamos") && (
            <Text style={styles.messageQuote}>
              💬 "{notification.message}"
            </Text>
          )}
          <Text style={styles.compactTime}>
            {formatTimeAgo(notification.createdAt)}
          </Text>

          {isProjectInvitation && !hasResponded && canShowActions && (
            <View style={styles.compactActions}>
              <TouchableOpacity
                style={[styles.compactButton, styles.acceptButton]}
                onPress={handleAccept}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={12} color="#fff" />
                    <Text style={styles.compactButtonText}>Aceptar</Text>
                  </>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.compactButton, styles.declineButton]}
                onPress={handleDecline}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator size="small" color="#666" />
                ) : (
                  <>
                    <Ionicons name="close" size={12} color="#666" />
                    <Text style={styles.declineButtonText}>Rechazar</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {hasResponded && (
            <View style={styles.respondedBadge}>
              <Text style={styles.respondedText}>Respondido</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    )
  }

  // Vista expandida para página de notificaciones
  return (
    <View style={[styles.expandedContainer, !notification.read && styles.unreadExpanded]}>
      <View style={styles.expandedContent}>
        <View style={styles.iconContainer}>
          <Ionicons name="person-add" size={24} color="#17a2b8" />
        </View>

        <View style={styles.expandedDetails}>
          <View style={styles.expandedHeader}>
            <View>
              <Text style={styles.expandedTitle}>{notification.title}</Text>
              <Text style={styles.expandedSubtitle}>
                {notification.data.invitedByName || 'Un usuario'} te ha invitado a unirte al proyecto
              </Text>
            </View>
            {!notification.read && <View style={styles.unreadDot} />}
          </View>

          <View style={styles.projectInfo}>
            <Text style={styles.projectName}>Proyecto: {notification.data.projectName || 'Proyecto desconocido'}</Text>
            <Text style={styles.invitedBy}>
              Invitado por: {notification.data.invitedByName || 'Usuario desconocido'}
            </Text>
            {isEmailInvitation && notification.data.email && (
              <Text style={styles.emailInfo}>
                Enviado a: {notification.data.email}
              </Text>
            )}
            {notification.message && !notification.message.includes("te ha invitado") && (
              <View style={styles.messageContainer}>
                <Text style={styles.messageLabel}>Mensaje:</Text>
                <Text style={styles.messageText}>"{notification.message}"</Text>
              </View>
            )}
          </View>

          <View style={styles.expandedFooter}>
            <Text style={styles.expandedTime}>
              {formatTimeAgo(notification.createdAt)}
            </Text>

            {isProjectInvitation && !hasResponded && canShowActions ? (
              <View style={styles.expandedActions}>
                <TouchableOpacity
                  style={[styles.expandedButton, styles.acceptButton]}
                  onPress={handleAccept}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="checkmark" size={16} color="#fff" />
                      <Text style={styles.expandedButtonText}>Aceptar Invitación</Text>
                    </>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.expandedButton, styles.declineButton]}
                  onPress={handleDecline}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <ActivityIndicator size="small" color="#666" />
                  ) : (
                    <>
                      <Ionicons name="close" size={16} color="#666" />
                      <Text style={styles.declineButtonText}>Rechazar</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : hasResponded ? (
              <View style={styles.respondedBadge}>
                <Text style={styles.respondedText}>Respondido</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.markAsReadButton}
                onPress={handleMarkAsRead}
              >
                <Text style={styles.markAsReadText}>Marcar como leída</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  compactContainer: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  unreadCompact: {
    backgroundColor: '#f8f9fa',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e7f8ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  compactContent: {
    flex: 1,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  compactTitle: {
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
  compactMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  messageQuote: {
    fontSize: 12,
    color: '#333',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  compactTime: {
    fontSize: 12,
    color: '#999',
  },
  compactActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  compactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  acceptButton: {
    backgroundColor: '#28a745',
  },
  declineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  compactButtonText: {
    color: '#fff',
    fontSize: 12,
    marginLeft: 4,
  },
  declineButtonText: {
    color: '#666',
    fontSize: 12,
    marginLeft: 4,
  },
  respondedBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    marginTop: 8,
  },
  respondedText: {
    fontSize: 12,
    color: '#666',
  },
  expandedContainer: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    padding: 16,
    marginBottom: 12,
  },
  unreadExpanded: {
    backgroundColor: '#f8f9fa',
  },
  expandedContent: {
    flexDirection: 'row',
  },
  expandedDetails: {
    flex: 1,
    marginLeft: 16,
  },
  expandedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  expandedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  expandedSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  projectInfo: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  invitedBy: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  emailInfo: {
    fontSize: 14,
    color: '#666',
  },
  messageContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  messageLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  expandedFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expandedTime: {
    fontSize: 12,
    color: '#999',
  },
  expandedActions: {
    flexDirection: 'row',
    gap: 8,
  },
  expandedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  expandedButtonText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 8,
  },
  markAsReadButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  markAsReadText: {
    color: '#007bff',
    fontSize: 14,
  },
})