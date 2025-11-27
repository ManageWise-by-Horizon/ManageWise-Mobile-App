import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { createApiUrl, apiRequest } from '../../../infrastructure/services/api-config';

interface OKR {
  id: string;
  projectId: string;
  title: string;
  description: string;
  type: 'objective';
  ownerId: string;
  quarter: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'at_risk';
  progress: number;
  startDate: string;
  endDate: string;
  createdAt: string;
  keyResults: any[];
}

interface DeleteOKRDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  okr: OKR | null;
  projectName: string;
  onOKRDeleted: () => void;
}

export function DeleteOKRDialog({
  open,
  onOpenChange,
  okr,
  projectName,
  onOKRDeleted,
}: DeleteOKRDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!okr) return;

    setLoading(true);
    try {
      // Eliminar el OKR usando la API real
      const url = createApiUrl(`/okrs/${okr.id}`);
      const response = await apiRequest(url, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Error al eliminar el OKR');
      }

      toast({
        title: 'OKR eliminado exitosamente',
        description: `El objetivo "${okr.title}" ha sido eliminado del proyecto`,
      });

      onOKRDeleted();
      onOpenChange(false);
    } catch (error) {
      console.error('Error deleting OKR:', error);
      toast({
        title: 'Error al eliminar OKR',
        description: 'Hubo un problema al eliminar el objetivo. Inténtalo nuevamente.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completado';
      case 'in_progress':
        return 'En progreso';
      case 'at_risk':
        return 'En riesgo';
      case 'not_started':
        return 'No iniciado';
      default:
        return 'Desconocido';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#10b981'; // green
      case 'in_progress':
        return '#3b82f6'; // blue
      case 'at_risk':
        return '#f59e0b'; // amber
      case 'not_started':
        return '#6b7280'; // gray
      default:
        return '#6b7280';
    }
  };

  if (!okr) return null;

  return (
    <Modal visible={open} animationType="fade" transparent={true} onRequestClose={() => onOpenChange(false)}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Ionicons name="trash-outline" size={24} color="#dc2626" />
              <Text style={styles.title}>Eliminar OKR</Text>
            </View>
            <TouchableOpacity onPress={() => onOpenChange(false)} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <Text style={styles.description}>
            Esta acción no se puede deshacer. El objetivo y todos sus resultados clave serán eliminados permanentemente.
          </Text>

          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              {/* Información del OKR a eliminar */}
              <View style={styles.okrInfo}>
                <View style={styles.okrInfoContent}>
                  <Ionicons name="trophy-outline" size={20} color="#dc2626" style={styles.okrIcon} />
                  <View style={styles.okrDetails}>
                    <Text style={styles.okrTitle}>{okr.title}</Text>
                    <Text style={styles.okrDescription}>{okr.description}</Text>
                    <View style={styles.badges}>
                      <View style={[styles.badge, { backgroundColor: getStatusColor(okr.status) }]}>
                        <Text style={styles.badgeText}>{getStatusLabel(okr.status)}</Text>
                      </View>
                      <View style={styles.badgeOutline}>
                        <Text style={styles.badgeOutlineText}>{okr.quarter}</Text>
                      </View>
                      <View style={styles.badgeSecondary}>
                        <Text style={styles.badgeSecondaryText}>{okr.progress}% completado</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>

              {/* Información adicional */}
              <View style={styles.additionalInfo}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Proyecto:</Text>
                  <Text style={styles.infoValue}>{projectName}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Resultados clave:</Text>
                  <Text style={styles.infoValue}>{okr.keyResults.length}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Fecha de creación:</Text>
                  <Text style={styles.infoValue}>
                    {new Date(okr.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              {/* Advertencia */}
              <View style={styles.warning}>
                <Ionicons name="warning-outline" size={20} color="#dc2626" style={styles.warningIcon} />
                <View style={styles.warningContent}>
                  <Text style={styles.warningTitle}>¿Estás seguro?</Text>
                  <Text style={styles.warningText}>
                    Esta acción eliminará permanentemente el objetivo "{okr.title}"
                    y todos sus {okr.keyResults.length} resultados clave asociados.
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => onOpenChange(false)}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.deleteButton, loading && styles.disabledButton]}
              onPress={handleDelete}
              disabled={loading}
            >
              {loading ? (
                <Text style={styles.deleteButtonText}>Eliminando...</Text>
              ) : (
                <View style={styles.deleteButtonContent}>
                  <Ionicons name="trash-outline" size={16} color="#ffffff" />
                  <Text style={styles.deleteButtonText}>Eliminar OKR</Text>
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
  description: {
    fontSize: 14,
    color: '#6b7280',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  scrollView: {
    maxHeight: 400,
  },
  content: {
    padding: 20,
  },
  okrInfo: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  okrInfoContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  okrIcon: {
    marginTop: 2,
    marginRight: 12,
  },
  okrDetails: {
    flex: 1,
  },
  okrTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  okrDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  badgeOutline: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeOutlineText: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '500',
  },
  badgeSecondary: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeSecondaryText: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '500',
  },
  additionalInfo: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  warning: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  warningIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  warningContent: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#dc2626',
    marginBottom: 4,
  },
  warningText: {
    fontSize: 14,
    color: '#dc2626',
    lineHeight: 20,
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
  deleteButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
  },
});