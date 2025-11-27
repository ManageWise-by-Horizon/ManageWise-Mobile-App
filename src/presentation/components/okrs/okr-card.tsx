import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface KeyResult {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'at_risk';
}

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
  keyResults: KeyResult[];
}

interface OKRCardProps {
  okr: OKR;
  getUserName: (userId: string) => string;
  onEdit?: (okr: OKR) => void;
  onDelete?: (okrId: string) => void;
}

export function OKRCard({ okr, getUserName, onEdit, onDelete }: OKRCardProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return 'checkmark-circle';
      case 'in_progress':
        return 'time-outline';
      case 'at_risk':
        return 'warning-outline';
      case 'not_started':
        return 'close-circle-outline';
      default:
        return 'close-circle-outline';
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

  const calculateKeyResultProgress = (kr: KeyResult) => {
    if (kr.unit === 'percentage') {
      return Math.min(100, (kr.currentValue / kr.targetValue) * 100);
    } else if (kr.unit === 'seconds') {
      // Para tiempo, menor es mejor
      return Math.max(0, Math.min(100, ((kr.targetValue - kr.currentValue + kr.targetValue) / kr.targetValue) * 100));
    } else {
      return Math.min(100, (kr.currentValue / kr.targetValue) * 100);
    }
  };

  const ProgressBar = ({ value, height = 8 }: { value: number; height?: number }) => (
    <View style={[styles.progressBarContainer, { height }]}>
      <View
        style={[
          styles.progressBarFill,
          { width: `${Math.min(100, Math.max(0, value))}%` },
        ]}
      />
    </View>
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.titleRow}>
            <Ionicons
              name={getStatusIcon(okr.status)}
              size={20}
              color={getStatusColor(okr.status)}
            />
            <Text style={styles.title}>{okr.title}</Text>
          </View>
          <Text style={styles.description}>{okr.description}</Text>
        </View>

        <View style={styles.headerActions}>
          <View style={[styles.badge, { backgroundColor: getStatusColor(okr.status) }]}>
            <Text style={styles.badgeText}>{getStatusLabel(okr.status)}</Text>
          </View>
          <View style={styles.badgeOutline}>
            <Text style={styles.badgeOutlineText}>{okr.quarter}</Text>
          </View>

          <View style={styles.actionButtons}>
            {onEdit && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => onEdit(okr)}
              >
                <Ionicons name="create-outline" size={20} color="#6b7280" />
              </TouchableOpacity>
            )}
            {onDelete && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => onDelete(okr.id)}
              >
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      <View style={styles.metaInfo}>
        <View style={styles.metaItem}>
          <Ionicons name="person-outline" size={16} color="#6b7280" />
          <Text style={styles.metaText}>
            Responsable: {getUserName(okr.ownerId)}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="calendar-outline" size={16} color="#6b7280" />
          <Text style={styles.metaText}>
            {new Date(okr.startDate).toLocaleDateString()} - {new Date(okr.endDate).toLocaleDateString()}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Progreso general</Text>
            <Text style={styles.progressValue}>{okr.progress}%</Text>
          </View>
          <ProgressBar value={okr.progress} />
        </View>

        <View style={styles.keyResultsSection}>
          <View style={styles.keyResultsHeader}>
            <Ionicons name="trophy-outline" size={16} color="#374151" />
            <Text style={styles.keyResultsTitle}>
              Resultados Clave ({okr.keyResults.length})
            </Text>
          </View>

          <View style={styles.keyResultsList}>
            {okr.keyResults.map((kr) => (
              <View key={kr.id} style={styles.keyResultCard}>
                <View style={styles.keyResultHeader}>
                  <View style={styles.keyResultTitleRow}>
                    <Ionicons
                      name={getStatusIcon(kr.status)}
                      size={16}
                      color={getStatusColor(kr.status)}
                    />
                    <Text style={styles.keyResultTitle}>{kr.title}</Text>
                  </View>
                </View>

                <Text style={styles.keyResultDescription}>
                  {kr.description}
                </Text>

                <View style={styles.keyResultProgress}>
                  <Text style={styles.keyResultProgressText}>
                    {kr.unit === 'seconds' ? (
                      `Actual: ${kr.currentValue}s / Meta: ${kr.targetValue}s`
                    ) : (
                      `Progreso: ${kr.currentValue} / ${kr.targetValue} ${kr.unit}`
                    )}
                  </Text>
                  <Text style={styles.keyResultProgressValue}>
                    {Math.round(calculateKeyResultProgress(kr))}%
                  </Text>
                </View>

                <ProgressBar value={calculateKeyResultProgress(kr)} height={6} />
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    marginBottom: 16,
  },
  headerContent: {
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 8,
    flex: 1,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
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
    marginRight: 8,
  },
  badgeOutlineText: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  metaInfo: {
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 8,
  },
  content: {
    // Container for progress and key results
  },
  progressSection: {
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  progressValue: {
    fontSize: 14,
    color: '#6b7280',
  },
  progressBarContainer: {
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    backgroundColor: '#3b82f6',
    height: '100%',
  },
  keyResultsSection: {
    // Container for key results
  },
  keyResultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  keyResultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
  },
  keyResultsList: {
    // Container for key result cards
  },
  keyResultCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  keyResultHeader: {
    marginBottom: 8,
  },
  keyResultTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  keyResultTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginLeft: 6,
    flex: 1,
  },
  keyResultDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
    lineHeight: 16,
  },
  keyResultProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  keyResultProgressText: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1,
  },
  keyResultProgressValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
    marginLeft: 8,
  },
});