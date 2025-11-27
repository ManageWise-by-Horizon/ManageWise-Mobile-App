import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Modal,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { CreateUserStoryDialog } from '../backlogs/create-user-story-dialog';
import { UserStoryDetailModal } from '../backlogs/user-story-detail-modal';
import { createApiUrl } from '../../../infrastructure/services/api-config';

// Custom Card components
const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>
    {children}
  </View>
);

const CardHeader = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.cardHeader, style]}>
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

// Custom Badge component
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

// Custom Button component
const Button = ({
  children,
  onPress,
  variant,
  size,
  style,
  disabled
}: {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: string;
  size?: string;
  style?: any;
  disabled?: boolean;
}) => (
  <TouchableOpacity
    style={[
      styles.button,
      variant === 'ghost' && styles.buttonGhost,
      variant === 'destructive' && styles.buttonDestructive,
      size === 'icon' && styles.buttonIcon,
      disabled && styles.buttonDisabled,
      style
    ]}
    onPress={onPress}
    disabled={disabled}
  >
    {children}
  </TouchableOpacity>
);

// Mobile-friendly action sheet primitives for row actions
const ActionSheet = ({
  visible,
  onClose,
  title,
  description,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
}) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}
  >
    <TouchableOpacity
      style={styles.sheetOverlay}
      activeOpacity={1}
      onPress={onClose}
    >
      <TouchableWithoutFeedback>
        <View style={styles.sheetContainer}>
          <View style={styles.sheetHandle} />
          {title && (
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{title}</Text>
              {description ? (
                <Text style={styles.sheetDescription}>{description}</Text>
              ) : null}
            </View>
          )}
          {children}
        </View>
      </TouchableWithoutFeedback>
    </TouchableOpacity>
  </Modal>
);

const ActionSheetItem = ({
  icon,
  label,
  onPress,
  destructive,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) => (
  <TouchableOpacity style={styles.sheetItem} onPress={onPress}>
    {icon}
    <Text
      style={[
        styles.sheetItemLabel,
        destructive && styles.sheetItemLabelDestructive,
      ]}
    >
      {label}
    </Text>
  </TouchableOpacity>
);

interface UserStory {
  id: string;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  storyPoints: number;
  acceptanceCriteria: string[];
  status: string;
  projectId: string;
  createdBy: string;
  createdAt: string;
  aiGenerated?: boolean;
  qualityMetrics?: {
    bleu: number;
    rouge: number;
  };
}

interface ProjectBacklogProps {
  projectId: string;
  projectName: string;
  externalUserStories?: UserStory[]; // User Stories desde el padre (actualizadas en tiempo real)
}

export function ProjectBacklog({ projectId, projectName, externalUserStories }: ProjectBacklogProps) {
  const [userStories, setUserStories] = useState<UserStory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedUserStory, setSelectedUserStory] = useState<UserStory | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [actionStory, setActionStory] = useState<UserStory | null>(null);
  const { toast } = useToast();

  const sortedUserStories = useMemo(() => {
    const priorityOrder: Record<string, number> = {
      "alta": 0, "high": 0,
      "media": 1, "medium": 1,
      "baja": 2, "low": 2,
    };

    return [...userStories].sort((a, b) => (
      (priorityOrder[a.priority.toLowerCase()] ?? 3) - (priorityOrder[b.priority.toLowerCase()] ?? 3)
    ));
  }, [userStories]);

  // Si hay User Stories externas (del padre), usarlas en lugar de fetch
  useEffect(() => {
    if (externalUserStories) {
      setUserStories(externalUserStories);
      setIsLoading(false);
    } else {
      fetchUserStories();
    }
  }, [projectId, externalUserStories]);

  const fetchUserStories = async () => {
    try {
      const response = await fetch(createApiUrl(`/userStories?projectId=${projectId}`));
      const data = await response.json();
      setUserStories(data);
    } catch (error) {
      console.error("Error fetching user stories:", error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las user stories",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUserStory = async (storyId: string) => {
    Alert.alert(
      "Eliminar User Story",
      "¿Estás seguro de que deseas eliminar esta user story?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await fetch(createApiUrl(`/userStories/${storyId}`), {
                method: "DELETE",
              });
              toast({
                title: "User Story eliminada",
                description: "La user story ha sido eliminada exitosamente",
              });
              fetchUserStories();
            } catch (error) {
              toast({
                title: "Error",
                description: "No se pudo eliminar la user story",
                variant: "destructive",
              });
            }
          }
        }
      ]
    );
  };

  const openActionSheet = (story: UserStory) => setActionStory(story);
  const closeActionSheet = () => setActionStory(null);

  const handleActionEdit = () => {
    if (!actionStory) return;
    setSelectedUserStory(actionStory);
    setIsDetailModalOpen(true);
    closeActionSheet();
  };

  const handleActionDelete = () => {
    if (!actionStory) return;
    const storyId = actionStory.id;
    closeActionSheet();
    handleDeleteUserStory(storyId);
  };

  const totalStoryPoints = userStories.reduce((sum, story) => sum + story.storyPoints, 0);

  // Helper functions for UI
  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
      case 'alta':
        return { backgroundColor: '#fee2e2', borderColor: '#fecaca' };
      case 'medium':
      case 'media':
        return { backgroundColor: '#fef3c7', borderColor: '#fde68a' };
      case 'low':
      case 'baja':
        return { backgroundColor: '#d1fae5', borderColor: '#a7f3d0' };
      default:
        return { backgroundColor: '#f3f4f6', borderColor: '#e5e7eb' };
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'Alta';
      case 'medium':
        return 'Media';
      case 'low':
        return 'Baja';
      default:
        return priority;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'todo':
        return { backgroundColor: '#e5e7eb', borderColor: '#d1d5db' };
      case 'in_progress':
      case 'in-progress':
        return { backgroundColor: '#dbeafe', borderColor: '#bfdbfe' };
      case 'done':
        return { backgroundColor: '#d1fae5', borderColor: '#a7f3d0' };
      default:
        return { backgroundColor: '#f3f4f6', borderColor: '#e5e7eb' };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'todo':
        return 'Por Hacer';
      case 'in_progress':
      case 'in-progress':
        return 'En Progreso';
      case 'done':
        return 'Completada';
      default:
        return status;
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={styles.loadingCard}>
            <CardHeader>
              <View style={styles.loadingSkeleton} />
            </CardHeader>
            <CardContent>
              <View style={styles.loadingSkeleton} />
            </CardContent>
          </Card>
        ))}
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Stats */}
      <View style={styles.statsGrid}>
        <Card>
          <CardHeader style={styles.statHeader}>
            <CardTitle style={styles.statTitle}>Total User Stories</CardTitle>
            <Ionicons name="radio-button-off-outline" size={16} color="#6b7280" />
          </CardHeader>
          <CardContent>
            <Text style={styles.statValue}>{userStories.length}</Text>
            <Text style={styles.statDescription}>en el backlog</Text>
          </CardContent>
        </Card>

        <Card>
          <CardHeader style={styles.statHeader}>
            <CardTitle style={styles.statTitle}>Story Points</CardTitle>
            <Ionicons name="trending-up-outline" size={16} color="#6b7280" />
          </CardHeader>
          <CardContent>
            <Text style={styles.statValue}>{totalStoryPoints}</Text>
            <Text style={styles.statDescription}>puntos totales</Text>
          </CardContent>
        </Card>

        <Card>
          <CardHeader style={styles.statHeader}>
            <CardTitle style={styles.statTitle}>Completadas</CardTitle>
            <Ionicons name="checkmark-circle-outline" size={16} color="#6b7280" />
          </CardHeader>
          <CardContent>
            <Text style={styles.statValue}>
              {userStories.filter((us) => us.status === "done").length}
            </Text>
            <Text style={styles.statDescription}>de {userStories.length}</Text>
          </CardContent>
        </Card>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Product Backlog</Text>
          <Text style={styles.headerDescription}>
            User Stories priorizadas para {projectName}
          </Text>
        </View>
        <Button onPress={() => setIsCreateDialogOpen(true)} style={styles.createButton}>
          <Ionicons name="add" size={16} color="#ffffff" />
          <Text style={styles.createButtonText}>Nueva User Story</Text>
        </Button>
      </View>

      {/* User Stories List */}
      {sortedUserStories.length === 0 ? (
        <Card style={styles.emptyState}>
          <View style={styles.emptyStateContent}>
            <Ionicons name="document-text-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyStateTitle}>No hay User Stories</Text>
            <Text style={styles.emptyStateDescription}>
              Comienza agregando user stories a tu backlog
            </Text>
            <Button onPress={() => setIsCreateDialogOpen(true)} style={styles.emptyStateButton}>
              <Ionicons name="add" size={16} color="#ffffff" />
              <Text style={styles.createButtonText}>Crear Primera User Story</Text>
            </Button>
          </View>
        </Card>
      ) : (
        <View style={styles.storyList}>
          {sortedUserStories.map((story, index) => (
            <TouchableOpacity
              key={story.id}
              style={styles.storyCard}
              onPress={() => {
                setSelectedUserStory(story);
                setIsDetailModalOpen(true);
              }}
            >
              <View style={styles.storyCardHeader}>
                <View style={styles.storyIdRow}>
                  <Badge variant="outline" style={styles.idBadge}>
                    <Text style={styles.idBadgeText}>US-{String(index + 1).padStart(2, '0')}</Text>
                  </Badge>
                  {story.aiGenerated && (
                    <View style={styles.aiChip}>
                      <Ionicons name="sparkles" size={12} color="#6b7280" />
                      <Text style={styles.aiChipText}>IA</Text>
                    </View>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.inlineActionButton}
                  onPress={(event) => {
                    event.stopPropagation();
                    openActionSheet(story);
                  }}
                >
                  <Ionicons name="ellipsis-horizontal" size={18} color="#6b7280" />
                </TouchableOpacity>
              </View>

              <Text style={styles.storyTitle} numberOfLines={2}>{story.title}</Text>
              <Text style={styles.storyDescription} numberOfLines={2}>{story.description}</Text>

              <View style={styles.storyTagsRow}>
                <Badge style={[styles.tagBadge, getPriorityColor(story.priority)]}>
                  {getPriorityLabel(story.priority)}
                </Badge>
                <Badge style={[styles.tagBadge, getStatusColor(story.status)]}>
                  {getStatusLabel(story.status)}
                </Badge>
                <Badge variant="secondary" style={styles.tagBadge}>
                  {story.storyPoints} pts
                </Badge>
              </View>

              {story.acceptanceCriteria?.length ? (
                <Text style={styles.criteriaText}>
                  {story.acceptanceCriteria.length} criterios de aceptación
                </Text>
              ) : null}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Create User Story Dialog */}
      <CreateUserStoryDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        projectId={projectId}
        backlogId={projectId}
        onStoryCreated={fetchUserStories}
      />

      {/* User Story Detail Modal */}
      <UserStoryDetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        userStory={selectedUserStory}
        projectId={projectId}
      />

      <ActionSheet
        visible={!!actionStory}
        onClose={closeActionSheet}
        title={actionStory?.title}
        description="Selecciona una acción"
      >
        <ActionSheetItem
          icon={<Ionicons name="information-circle-outline" size={18} color="#374151" />}
          label="Ver detalle"
          onPress={handleActionEdit}
        />
        <ActionSheetItem
          icon={<Ionicons name="trash-outline" size={18} color="#dc2626" />}
          label="Eliminar"
          destructive
          onPress={handleActionDelete}
        />
      </ActionSheet>
    </ScrollView>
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
    marginBottom: 8,
  },
  cardHeader: {
    padding: 16,
    paddingBottom: 8,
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
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#3b82f6',
  },
  badgeOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  badgeSecondary: {
    backgroundColor: '#f3f4f6',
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
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },
  buttonDestructive: {
    backgroundColor: '#dc2626',
  },
  buttonIcon: {
    width: 32,
    height: 32,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 12,
  },
  sheetHandle: {
    width: 48,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#e5e7eb',
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetHeader: {
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  sheetDescription: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  sheetItemLabel: {
    fontSize: 16,
    color: '#111827',
    marginLeft: 12,
  },
  sheetItemLabelDestructive: {
    color: '#dc2626',
  },
  loadingContainer: {
    padding: 16,
  },
  loadingCard: {
    marginBottom: 16,
  },
  loadingSkeleton: {
    height: 20,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    marginBottom: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statDescription: {
    fontSize: 12,
    color: '#6b7280',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 0,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  emptyState: {
    margin: 16,
  },
  emptyStateContent: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyStateButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storyList: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  storyCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    padding: 16,
    marginBottom: 12,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  storyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  storyIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inlineActionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
  },
  storyTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  tagBadge: {
    marginRight: 8,
    marginBottom: 8,
  },
  criteriaText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  idBadge: {
    backgroundColor: 'transparent',
    borderColor: '#d1d5db',
  },
  idBadgeText: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: '#6b7280',
  },
  storyTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  storyDescription: {
    fontSize: 12,
    color: '#6b7280',
  },
  aiChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  aiChipText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
});