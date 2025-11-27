import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { createApiUrl } from '../../../infrastructure/services/api-config';

interface ProjectInvitation {
  id: string;
  projectId: string;
  email: string;
  invitedBy: string;
  invitedByName: string;
  message: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'cancelled';
  createdAt: string;
  expiresAt: string;
}

interface ProjectInvitationsProps {
  projectId: string;
  onInvitationUpdated?: () => void;
}

// Custom components
const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const CardHeader = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.cardHeader, style]}>{children}</View>
);

const CardTitle = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <Text style={[styles.cardTitle, style]}>{children}</Text>
);

const CardDescription = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <Text style={[styles.cardDescription, style]}>{children}</Text>
);

const CardContent = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.cardContent, style]}>{children}</View>
);

const Badge = ({ children, variant, style }: {
  children: React.ReactNode;
  variant?: string;
  style?: any;
}) => (
  <View style={[
    styles.badge,
    variant === 'outline' && styles.badgeOutline,
    variant === 'secondary' && styles.badgeSecondary,
    variant === 'destructive' && styles.badgeDestructive,
    variant === 'default' && styles.badgeDefault,
    style
  ]}>
    <Text style={[
      styles.badgeText,
      variant === 'outline' && styles.badgeTextOutline,
      variant === 'secondary' && styles.badgeTextSecondary,
      variant === 'destructive' && styles.badgeTextDestructive,
      variant === 'default' && styles.badgeTextDefault
    ]}>
      {children}
    </Text>
  </View>
);

const Button = ({ children, onPress, disabled, variant, size, style }: {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  variant?: string;
  size?: string;
  style?: any;
}) => (
  <TouchableOpacity
    style={[
      styles.button,
      variant === 'outline' && styles.buttonOutline,
      size === 'sm' && styles.buttonSmall,
      disabled && styles.buttonDisabled,
      style
    ]}
    onPress={onPress}
    disabled={disabled}
  >
    {children}
  </TouchableOpacity>
);

export function ProjectInvitations({ projectId, onInvitationUpdated }: ProjectInvitationsProps) {
  const { toast } = useToast();
  const [invitations, setInvitations] = useState<ProjectInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchInvitations();
  }, [projectId]);

  const fetchInvitations = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(createApiUrl(`/projectInvitations?projectId=${projectId}`));
      const data = await response.json();
      setInvitations(data);
    } catch (error) {
      console.error('Error fetching invitations:', error);
      toast({
        title: 'Error',
        description: 'No se pudieron cargar las invitaciones',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resendInvitation = async (invitationId: string) => {
    try {
      // Simular reenvío de invitación
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: 'Invitación reenviada',
        description: 'La invitación ha sido reenviada por email',
      });
    } catch (error) {
      console.error('Error resending invitation:', error);
      toast({
        title: 'Error',
        description: 'No se pudo reenviar la invitación',
        variant: 'destructive',
      });
    }
  };

  const cancelInvitation = async (invitationId: string) => {
    Alert.alert(
      'Cancelar Invitación',
      '¿Estás seguro de que deseas cancelar esta invitación?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          style: 'destructive',
          onPress: async () => {
            try {
              await fetch(createApiUrl(`/projectInvitations/${invitationId}`), {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'cancelled' }),
              });

              toast({
                title: 'Invitación cancelada',
                description: 'La invitación ha sido cancelada',
              });

              fetchInvitations();
              onInvitationUpdated?.();
            } catch (error) {
              console.error('Error cancelling invitation:', error);
              toast({
                title: 'Error',
                description: 'No se pudo cancelar la invitación',
                variant: 'destructive',
              });
            }
          }
        }
      ]
    );
  };

  const getStatusBadge = (status: string, expiresAt: string) => {
    const isExpired = new Date(expiresAt) < new Date();

    if (isExpired && status === 'pending') {
      return <Badge variant="destructive">Expirada</Badge>;
    }

    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pendiente</Badge>;
      case 'accepted':
        return <Badge variant="default">Aceptada</Badge>;
      case 'declined':
        return <Badge variant="destructive">Rechazada</Badge>;
      case 'cancelled':
        return <Badge variant="outline">Cancelada</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);
    const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

    if (diffInHours < 1) {
      const minutes = Math.floor(diffInMs / (1000 * 60));
      return `hace ${minutes} minuto${minutes !== 1 ? 's' : ''}`;
    } else if (diffInDays < 1) {
      const hours = Math.floor(diffInHours);
      return `hace ${hours} hora${hours !== 1 ? 's' : ''}`;
    } else if (diffInDays < 7) {
      const days = Math.floor(diffInDays);
      return `hace ${days} día${days !== 1 ? 's' : ''}`;
    } else {
      return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
  };

  const renderInvitationItem = (invitation: ProjectInvitation) => {
    const isExpired = new Date(invitation.expiresAt) < new Date();
    const canTakeActions = invitation.status === 'pending' && !isExpired;

    return (
      <View key={invitation.id} style={styles.invitationItem}>
        <View style={styles.invitationContent}>
          <View style={styles.invitationHeader}>
            <View style={styles.userIcon}>
              <Ionicons name="person-outline" size={20} color="#6b7280" />
            </View>
            <View style={styles.invitationInfo}>
              <Text style={styles.invitationEmail}>{invitation.email}</Text>
              <View style={styles.invitationMeta}>
                <Text style={styles.invitationInvitedBy}>
                  Invitado por {invitation.invitedByName}
                </Text>
                <View style={styles.timeContainer}>
                  <Ionicons name="time-outline" size={12} color="#6b7280" />
                  <Text style={styles.invitationTime}>
                    {formatTimeAgo(invitation.createdAt)}
                  </Text>
                </View>
              </View>
              {invitation.message && (
                <Text style={styles.invitationMessage} numberOfLines={2}>
                  {'\u201C'}
                  {invitation.message}
                  {'\u201D'}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.invitationActions}>
            {getStatusBadge(invitation.status, invitation.expiresAt)}

            {canTakeActions && (
              <View style={styles.actionButtons}>
                <Button
                  size="sm"
                  variant="outline"
                  onPress={() => resendInvitation(invitation.id)}
                  style={styles.resendButton}
                >
                  <Ionicons name="refresh-outline" size={14} color="#6b7280" />
                  <Text style={styles.resendButtonText}>Reenviar</Text>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onPress={() => cancelInvitation(invitation.id)}
                  style={styles.cancelButton}
                >
                  <Ionicons name="trash-outline" size={14} color="#dc2626" />
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </Button>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <Card style={styles.container}>
      <CardHeader>
        <CardTitle>
          <View style={styles.titleContainer}>
            <Ionicons name="mail-outline" size={20} color="#3b82f6" />
            <Text style={styles.titleText}>Invitaciones Pendientes</Text>
          </View>
        </CardTitle>
        <CardDescription>
          Gestiona las invitaciones por email enviadas a usuarios externos
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text style={styles.loadingText}>Cargando invitaciones...</Text>
          </View>
        ) : invitations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="mail-outline" size={48} color="#d1d5db" />
            <Text style={styles.emptyText}>
              No hay invitaciones pendientes para este proyecto
            </Text>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.invitationsList}>
              {invitations.map(renderInvitationItem)}
            </View>
          </ScrollView>
        )}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 16,
  },
  card: {
    borderRadius: 12,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 8,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  cardContent: {
    padding: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 12,
  },
  invitationsList: {
    gap: 12,
  },
  invitationItem: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
  },
  invitationContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  invitationHeader: {
    flexDirection: 'row',
    flex: 1,
  },
  userIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  invitationInfo: {
    flex: 1,
  },
  invitationEmail: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  invitationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  invitationInvitedBy: {
    fontSize: 12,
    color: '#6b7280',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  invitationTime: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  invitationMessage: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 4,
  },
  invitationActions: {
    alignItems: 'flex-end',
    gap: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  resendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  resendButtonText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#dc2626',
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  cancelButtonText: {
    fontSize: 12,
    color: '#dc2626',
    marginLeft: 4,
  },
  // Custom component styles
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#3b82f6',
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  badgeOutline: {
    backgroundColor: 'transparent',
    borderColor: '#d1d5db',
  },
  badgeSecondary: {
    backgroundColor: '#f3f4f6',
    borderColor: '#e5e7eb',
  },
  badgeDestructive: {
    backgroundColor: '#fee2e2',
    borderColor: '#fecaca',
  },
  badgeDefault: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
  badgeTextOutline: {
    color: '#374151',
  },
  badgeTextSecondary: {
    color: '#6b7280',
  },
  badgeTextDestructive: {
    color: '#dc2626',
  },
  badgeTextDefault: {
    color: '#ffffff',
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  buttonSmall: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});