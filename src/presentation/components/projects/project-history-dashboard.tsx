import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { useAuth } from '../../providers/AuthProvider';
import { useProjectHistory } from '../../hooks/use-project-history';
import { createApiUrl } from '../../../infrastructure/services/api-config';
import { PermissionGuard } from './permission-guard';

interface ProjectHistoryEntry {
  id: string;
  projectId: string;
  entityType: string;
  entityId: string;
  changeType: string;
  description: string;
  oldValue?: any;
  newValue?: any;
  metadata?: any;
  userId: string;
  userAgent: string;
  source: string;
  timestamp: string;
  details?: any;
}

type ChangeType = string;
type EntityType = string;

interface ProjectHistoryDashboardProps {
  projectId: string;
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
    style
  ]}>
    <Text style={[
      styles.badgeText,
      variant === 'outline' && styles.badgeTextOutline,
      variant === 'secondary' && styles.badgeTextSecondary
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

const Input = ({ placeholder, value, onChangeText, style }: {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  style?: any;
}) => (
  <TextInput
    style={[styles.input, style]}
    placeholder={placeholder}
    value={value}
    onChangeText={onChangeText}
  />
);

const Avatar = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.avatar, style]}>
    {children}
  </View>
);

const AvatarImage = ({ source, style }: { source?: string; style?: any }) => {
  // In a real app, you'd use Image component here
  return null;
};

const AvatarFallback = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.avatarFallback, style]}>
    <Text style={styles.avatarFallbackText}>{children}</Text>
  </View>
);

const Separator = ({ style }: { style?: any }) => (
  <View style={[styles.separator, style]} />
);

const CHANGE_TYPE_LABELS: Record<string, string> = {
  'project_created': 'Proyecto creado',
  'project_updated': 'Proyecto actualizado',
  'project_deleted': 'Proyecto eliminado',
  'project_status_changed': 'Estado del proyecto cambiado',
  'user_story_created': 'Historia de usuario creada',
  'user_story_updated': 'Historia de usuario actualizada',
  'user_story_deleted': 'Historia de usuario eliminada',
  'user_story_status_changed': 'Estado de historia cambiado',
  'user_story_priority_changed': 'Prioridad de historia cambiada',
  'task_created': 'Tarea creada',
  'task_updated': 'Tarea actualizada',
  'task_deleted': 'Tarea eliminada',
  'task_status_changed': 'Estado de tarea cambiado',
  'task_assigned': 'Tarea asignada',
  'task_unassigned': 'Tarea desasignada',
  'sprint_created': 'Sprint creado',
  'sprint_updated': 'Sprint actualizado',
  'sprint_deleted': 'Sprint eliminado',
  'sprint_started': 'Sprint iniciado',
  'sprint_completed': 'Sprint completado',
  'objective_created': 'Objetivo creado',
  'objective_updated': 'Objetivo actualizado',
  'objective_deleted': 'Objetivo eliminado',
  'key_result_created': 'Resultado clave creado',
  'key_result_updated': 'Resultado clave actualizado',
  'key_result_deleted': 'Resultado clave eliminado',
  'key_result_progress_updated': 'Progreso actualizado',
  'comment_created': 'Comentario agregado',
  'comment_updated': 'Comentario actualizado',
  'comment_deleted': 'Comentario eliminado',
  'member_added': 'Miembro agregado',
  'member_removed': 'Miembro removido',
  'member_role_changed': 'Rol de miembro cambiado'
};

const ENTITY_TYPE_LABELS: Record<string, string> = {
  'project': 'Proyecto',
  'userStory': 'Historia de Usuario',
  'task': 'Tarea',
  'sprint': 'Sprint',
  'objective': 'Objetivo',
  'keyResult': 'Resultado Clave',
  'comment': 'Comentario',
  'member': 'Miembro'
};

const CHANGE_TYPE_ICONS: Record<string, string> = {
  'project': 'folder-open-outline',
  'userStory': 'document-text-outline',
  'task': 'checkmark-square-outline',
  'sprint': 'calendar-outline',
  'objective': 'trophy-outline',
  'keyResult': 'trophy-outline',
  'comment': 'chatbubble-outline',
  'member': 'person-add-outline'
};

const CHANGE_TYPE_COLORS: Record<string, any> = {
  'created': { backgroundColor: '#dcfce7', borderColor: '#bbf7d0', textColor: '#166534' },
  'updated': { backgroundColor: '#dbeafe', borderColor: '#bfdbfe', textColor: '#1e40af' },
  'deleted': { backgroundColor: '#fee2e2', borderColor: '#fecaca', textColor: '#991b1b' },
  'status_changed': { backgroundColor: '#fef3c7', borderColor: '#fde68a', textColor: '#92400e' },
  'assigned': { backgroundColor: '#faf5ff', borderColor: '#e9d5ff', textColor: '#7c3aed' },
  'default': { backgroundColor: '#f3f4f6', borderColor: '#e5e7eb', textColor: '#374151' }
};

export function ProjectHistoryDashboard({ projectId }: ProjectHistoryDashboardProps) {
  const { user } = useAuth();
  const { logChange, getHistory, isLoading } = useProjectHistory();
  const { toast } = useToast();

  const [history, setHistory] = useState<ProjectHistoryEntry[]>([]);
  const [filterUserId, setFilterUserId] = useState<string>('');
  const [filterChangeType, setFilterChangeType] = useState<string>('');
  const [filterEntityType, setFilterEntityType] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const itemsPerPage = 10;

  useEffect(() => {
    if (projectId && user) {
      loadHistory();
      loadUsers();
    }
  }, [projectId, user]);

  const loadHistory = async () => {
    try {
      const historyData = await getHistory(projectId);
      setHistory(historyData || []);
    } catch (error) {
      console.error('Error loading history:', error);
      toast({
        title: 'Error',
        description: 'No se pudo cargar el historial',
        variant: 'destructive',
      });
    }
  };

  const loadUsers = async () => {
    try {
      const response = await fetch(createApiUrl('/users'));
      if (response.ok) {
        const usersData = await response.json();
        setUsers(usersData);
      }
    } catch (err) {
      console.error('Error loading users:', err);
    }
  };

  const handleFilter = () => {
    const filters: any = { projectId };

    if (filterUserId && filterUserId !== 'all') filters.userId = filterUserId;
    if (filterChangeType && filterChangeType !== 'all') filters.changeType = filterChangeType;
    if (filterEntityType && filterEntityType !== 'all') filters.entityType = filterEntityType;

    getHistory(filters).then(historyData => {
      setHistory(historyData || []);
      setCurrentPage(1);
    }).catch(error => {
      console.error('Error filtering history:', error);
    });
  };

  const clearFilters = () => {
    setFilterUserId('');
    setFilterChangeType('');
    setFilterEntityType('');
    setSearchTerm('');
    loadHistory();
    setCurrentPage(1);
  };

  const getChangeTypeColor = (changeType: string) => {
    if (changeType.includes('created')) return CHANGE_TYPE_COLORS.created;
    if (changeType.includes('updated')) return CHANGE_TYPE_COLORS.updated;
    if (changeType.includes('deleted')) return CHANGE_TYPE_COLORS.deleted;
    if (changeType.includes('status_changed')) return CHANGE_TYPE_COLORS.status_changed;
    if (changeType.includes('assigned')) return CHANGE_TYPE_COLORS.assigned;
    return CHANGE_TYPE_COLORS.default;
  };

  const getEntityIcon = (entityType: string) => {
    return CHANGE_TYPE_ICONS[entityType] || 'document-text-outline';
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getUserName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Usuario desconocido';
  };

  const getUserAvatar = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user?.avatar;
  };

  const filteredHistory = history.filter(entry => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      entry.description.toLowerCase().includes(searchLower) ||
      (CHANGE_TYPE_LABELS[entry.changeType] || entry.changeType).toLowerCase().includes(searchLower) ||
      (ENTITY_TYPE_LABELS[entry.entityType] || entry.entityType).toLowerCase().includes(searchLower)
    );
  });

  // Paginación
  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedHistory = filteredHistory.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const renderHistoryItem = ({ item, index }: { item: ProjectHistoryEntry; index: number }) => {
    const colorStyle = getChangeTypeColor(item.changeType);

    return (
      <View>
        <View style={styles.historyItem}>
          <View style={styles.historyItemHeader}>
            <View style={styles.entityIcon}>
              <Ionicons name={getEntityIcon(item.entityType) as any} size={20} color="#6b7280" />
            </View>
            <Avatar style={styles.userAvatar}>
              <AvatarImage source={getUserAvatar(item.userId)} />
              <AvatarFallback>
                {getUserName(item.userId).charAt(0)}
              </AvatarFallback>
            </Avatar>
          </View>

          <View style={styles.historyItemContent}>
            <View style={styles.badgeContainer}>
              <Badge
                style={{
                  backgroundColor: colorStyle.backgroundColor,
                  borderColor: colorStyle.borderColor,
                }}
              >
                <Text style={{ color: colorStyle.textColor, fontSize: 12, fontWeight: '500' }}>
                  {CHANGE_TYPE_LABELS[item.changeType] || item.changeType}
                </Text>
              </Badge>
              <Badge variant="secondary">
                {ENTITY_TYPE_LABELS[item.entityType] || item.entityType}
              </Badge>
              {item.metadata?.source === 'ai_generated' && (
                <Badge variant="outline" style={styles.aiBadge}>
                  IA
                </Badge>
              )}
            </View>

            <Text style={styles.historyDescription}>
              {item.description}
            </Text>

            {item.details && Object.keys(item.details).length > 0 && (
              <View style={styles.detailsContainer}>
                {Object.entries(item.details).map(([key, value]) => (
                  <View key={key} style={styles.detailRow}>
                    <Text style={styles.detailKey}>
                      {key.replace(/([A-Z])/g, ' $1').toLowerCase()}:
                    </Text>
                    <Text style={styles.detailValue}>
                      {typeof value === 'object' && value !== null
                        ? Array.isArray(value)
                          ? value.join(', ')
                          : JSON.stringify(value)
                        : String(value)
                      }
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.historyMeta}>
              <View style={styles.metaItem}>
                <Ionicons name="person-outline" size={12} color="#6b7280" />
                <Text style={styles.metaText}>{getUserName(item.userId)}</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={12} color="#6b7280" />
                <Text style={styles.metaText}>{formatTimestamp(item.timestamp)}</Text>
              </View>
            </View>
          </View>
        </View>
        {index < paginatedHistory.length - 1 && <Separator />}
      </View>
    );
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <View style={styles.pagination}>
        <Text style={styles.paginationInfo}>
          Mostrando {startIndex + 1} - {Math.min(endIndex, filteredHistory.length)} de {filteredHistory.length} cambios
        </Text>
        <View style={styles.paginationControls}>
          <Button
            variant="outline"
            size="sm"
            onPress={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            style={styles.paginationButton}
          >
            <Text style={styles.paginationButtonText}>Anterior</Text>
          </Button>

          <View style={styles.pageNumbers}>
            {pages.map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onPress={() => handlePageChange(page)}
                style={styles.pageButton}
              >
                <Text style={[
                  styles.pageButtonText,
                  currentPage === page && styles.pageButtonTextActive
                ]}>
                  {page}
                </Text>
              </Button>
            ))}
          </View>

          <Button
            variant="outline"
            size="sm"
            onPress={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            style={styles.paginationButton}
          >
            <Text style={styles.paginationButtonText}>Siguiente</Text>
          </Button>
        </View>
      </View>
    );
  };

  return (
    <PermissionGuard
      projectId={projectId}
      userId={user?.id || ""}
      requiredPermission="read"
      showError={true}
    >
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Card>
          <CardHeader>
            <CardTitle>
              <View style={styles.titleContainer}>
                <Ionicons name="time-outline" size={20} color="#3b82f6" />
                <Text style={styles.titleText}>Historial de Cambios</Text>
              </View>
            </CardTitle>
            <CardDescription>
              Registro detallado de todas las modificaciones realizadas en el proyecto
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Filter Toggle */}
            <TouchableOpacity
              style={styles.filterToggle}
              onPress={() => setShowFilters(!showFilters)}
            >
              <Ionicons name="filter-outline" size={16} color="#6b7280" />
              <Text style={styles.filterToggleText}>
                {showFilters ? 'Ocultar filtros' : 'Mostrar filtros'}
              </Text>
              <Ionicons
                name={showFilters ? "chevron-up" : "chevron-down"}
                size={16}
                color="#6b7280"
              />
            </TouchableOpacity>

            {/* Filters */}
            {showFilters && (
              <View style={styles.filtersContainer}>
                <Input
                  placeholder="Buscar en descripción..."
                  value={searchTerm}
                  onChangeText={setSearchTerm}
                  style={styles.searchInput}
                />

                <View style={styles.filterButtons}>
                  <Button onPress={handleFilter} style={styles.filterButton}>
                    <Ionicons name="filter-outline" size={16} color="#ffffff" />
                    <Text style={styles.filterButtonText}>Filtrar</Text>
                  </Button>
                  <Button onPress={clearFilters} variant="outline" style={styles.clearButton}>
                    <Text style={styles.clearButtonText}>Limpiar</Text>
                  </Button>
                </View>
              </View>
            )}

            {/* History List */}
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text style={styles.loadingText}>Cargando historial...</Text>
              </View>
            ) : filteredHistory.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={48} color="#d1d5db" />
                <Text style={styles.emptyText}>
                  No se encontraron cambios con los filtros aplicados
                </Text>
              </View>
            ) : (
              <View style={styles.historyContainer}>
                <FlatList
                  data={paginatedHistory}
                  renderItem={renderHistoryItem}
                  keyExtractor={(item) => item.id}
                  showsVerticalScrollIndicator={false}
                  scrollEnabled={false}
                />
                {renderPagination()}
              </View>
            )}
          </CardContent>
        </Card>
      </ScrollView>
    </PermissionGuard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  card: {
    margin: 16,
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
  filterToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 16,
  },
  filterToggleText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
    flex: 1,
  },
  filtersContainer: {
    marginBottom: 20,
  },
  searchInput: {
    marginBottom: 12,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  filterButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  clearButton: {
    flex: 1,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '500',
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
  historyContainer: {
    flex: 1,
  },
  historyItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 8,
  },
  historyItemHeader: {
    alignItems: 'center',
    marginRight: 12,
  },
  entityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  historyItemContent: {
    flex: 1,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  aiBadge: {
    backgroundColor: '#faf5ff',
    borderColor: '#e9d5ff',
  },
  historyDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 20,
  },
  detailsContainer: {
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  detailKey: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
    minWidth: 80,
    textTransform: 'capitalize',
  },
  detailValue: {
    fontSize: 12,
    color: '#111827',
    flex: 1,
  },
  historyMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 8,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    marginTop: 16,
  },
  paginationInfo: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1,
  },
  paginationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paginationButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  paginationButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  pageNumbers: {
    flexDirection: 'row',
    gap: 4,
  },
  pageButton: {
    width: 32,
    height: 32,
    paddingHorizontal: 0,
    paddingVertical: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  pageButtonTextActive: {
    color: '#ffffff',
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
  },
  badgeSecondary: {
    backgroundColor: '#f3f4f6',
    borderColor: '#e5e7eb',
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
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarFallbackText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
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
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
});