import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Custom Skeleton component
const Skeleton = ({ width: w, height, style }: { width?: number | string; height: number; style?: any }) => {
  const animatedValue = new Animated.Value(0);

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: w,
          height,
          opacity,
        },
        style,
      ]}
    />
  );
};

// Loading skeleton
export function OKRsLoading() {
  return (
    <View style={styles.loadingContainer}>
      <View style={styles.loadingHeader}>
        <View>
          <Skeleton width={256} height={32} style={styles.loadingTitle} />
          <Skeleton width={384} height={16} />
        </View>
        <Skeleton width={128} height={40} />
      </View>

      <View style={styles.loadingCard}>
        <View style={styles.loadingCardHeader}>
          <Skeleton width={128} height={24} />
        </View>
        <View style={styles.loadingCardContent}>
          <View style={styles.loadingFiltersGrid}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={styles.loadingFilterItem}>
                <Skeleton width={80} height={16} style={styles.loadingFilterLabel} />
                <Skeleton width="100%" height={40} />
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.loadingCards}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={styles.loadingCard}>
            <View style={styles.loadingCardHeader}>
              <View style={styles.loadingCardHeaderContent}>
                <View style={styles.loadingCardTitleSection}>
                  <Skeleton width="75%" height={24} style={styles.loadingCardTitle} />
                  <Skeleton width="100%" height={16} />
                </View>
                <View style={styles.loadingCardBadges}>
                  <Skeleton width={80} height={24} />
                  <Skeleton width={64} height={24} />
                </View>
              </View>
              <View style={styles.loadingCardMeta}>
                <Skeleton width={128} height={16} />
                <Skeleton width={160} height={16} />
              </View>
            </View>
            <View style={styles.loadingCardContent}>
              <View style={styles.loadingProgressSection}>
                <Skeleton width={128} height={16} style={styles.loadingProgressLabel} />
                <Skeleton width="100%" height={8} />
              </View>
              <View style={styles.loadingKeyResultsSection}>
                <Skeleton width={160} height={16} style={styles.loadingKeyResultsTitle} />
                {[1, 2, 3].map((j) => (
                  <View key={j} style={styles.loadingKeyResultCard}>
                    <Skeleton width="75%" height={16} style={styles.loadingKeyResultTitle} />
                    <Skeleton width="100%" height={12} style={styles.loadingKeyResultDesc} />
                    <Skeleton width="100%" height={6} />
                  </View>
                ))}
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

// Error state
interface OKRsErrorProps {
  error: string;
  onRetry: () => void;
}

export function OKRsError({ error, onRetry }: OKRsErrorProps) {
  return (
    <View style={styles.errorContainer}>
      <Ionicons name="warning-outline" size={48} color="#ef4444" />
      <View style={styles.errorContent}>
        <Text style={styles.errorTitle}>Error al cargar OKRs</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Text style={styles.errorDescription}>
          Verifica tu conexión a internet e intenta nuevamente
        </Text>
      </View>
      <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
        <Ionicons name="refresh-outline" size={16} color="#ffffff" />
        <Text style={styles.retryButtonText}>Reintentar</Text>
      </TouchableOpacity>
    </View>
  );
}

// Empty state - no OKRs exist
interface OKRsEmptyProps {
  onCreateFirst: () => void;
  projectName?: string;
}

export function OKRsEmpty({ onCreateFirst, projectName }: OKRsEmptyProps) {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Ionicons name="trophy-outline" size={64} color="#d1d5db" />
        <View style={styles.emptyIconBadge}>
          <Ionicons name="add" size={16} color="#ffffff" />
        </View>
      </View>
      <View style={styles.emptyContent}>
        <Text style={styles.emptyTitle}>
          {projectName
            ? `No hay OKRs definidos para "${projectName}"`
            : 'No hay OKRs definidos'}
        </Text>
        <Text style={styles.emptyMessage}>
          Los OKRs (Objetivos y Resultados Clave) te ayudan a establecer metas claras y medir el progreso de tu equipo en este proyecto específico.
        </Text>
        <Text style={styles.emptyDescription}>
          {projectName
            ? `Comienza creando el primer objetivo para "${projectName}".`
            : 'Comienza creando tu primer objetivo para este proyecto.'}
        </Text>
      </View>
      <TouchableOpacity style={styles.createButton} onPress={onCreateFirst}>
        <Ionicons name="trophy-outline" size={16} color="#ffffff" />
        <Text style={styles.createButtonText}>Crear primer OKR</Text>
      </TouchableOpacity>
    </View>
  );
}

// No results from filters
export function OKRsNoResults() {
  return (
    <View style={styles.noResultsContainer}>
      <Ionicons name="search-outline" size={16} color="#6b7280" />
      <Text style={styles.noResultsText}>
        No se encontraron OKRs que coincidan con los filtros seleccionados.
        Intenta ajustar los criterios de búsqueda o limpiar los filtros.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Loading styles
  loadingContainer: {
    padding: 16,
  },
  loadingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  loadingTitle: {
    marginBottom: 8,
  },
  loadingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  loadingCardHeader: {
    marginBottom: 16,
  },
  loadingCardContent: {
    // Container
  },
  loadingFiltersGrid: {
    flexDirection: width > 768 ? 'row' : 'column',
    flexWrap: width > 768 ? 'wrap' : 'nowrap',
    gap: 16,
  },
  loadingFilterItem: {
    flex: width > 768 ? 1 : undefined,
    minWidth: width > 768 ? 200 : undefined,
  },
  loadingFilterLabel: {
    marginBottom: 8,
  },
  loadingCards: {
    gap: 16,
  },
  loadingCardHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  loadingCardTitleSection: {
    flex: 1,
  },
  loadingCardTitle: {
    marginBottom: 8,
  },
  loadingCardBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  loadingCardMeta: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
  },
  loadingProgressSection: {
    marginBottom: 20,
  },
  loadingProgressLabel: {
    marginBottom: 8,
  },
  loadingKeyResultsSection: {
    // Container
  },
  loadingKeyResultsTitle: {
    marginBottom: 12,
  },
  loadingKeyResultCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  loadingKeyResultTitle: {
    marginBottom: 8,
  },
  loadingKeyResultDesc: {
    marginBottom: 6,
  },

  // Error styles
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    minHeight: 400,
  },
  errorContent: {
    alignItems: 'center',
    marginVertical: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 4,
  },
  errorDescription: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },

  // Empty styles
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    minHeight: 400,
  },
  emptyIconContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  emptyIconBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContent: {
    alignItems: 'center',
    marginBottom: 24,
    maxWidth: 400,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  emptyMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 20,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },

  // No results styles
  noResultsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 16,
    marginVertical: 24,
  },
  noResultsText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },

  // Skeleton styles
  skeleton: {
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
  },
});