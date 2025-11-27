import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { useAuth } from '../../providers/AuthProvider';
import { useProjectHistory } from '../../hooks/use-project-history';
// Import task detail modal component
import { TaskDetailModal } from '../tasks/task-detail-modal';
import { createApiUrl } from '../../../infrastructure/services/api-config';

// Custom Card components
const Card = ({ children, style, onPress, onLongPress }: {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
  onLongPress?: () => void;
}) => (
  <TouchableOpacity
    style={[styles.card, style]}
    onPress={onPress}
    onLongPress={onLongPress}
    activeOpacity={0.7}
  >
    {children}
  </TouchableOpacity>
);

const CardContent = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.cardContent, style]}>
    {children}
  </View>
);

const CardHeader = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.cardHeader, style]}>
    {children}
  </View>
);

const CardTitle = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <Text style={[styles.cardTitle, style]}>{children}</Text>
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

// Custom Avatar component
const Avatar = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.avatar, style]}>
    {children}
  </View>
);

const AvatarImage = ({ source, alt }: { source?: string; alt?: string }) => {
  // In a real app, you'd use Image component here
  return null;
};

const AvatarFallback = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.avatarFallback, style]}>
    <Text style={styles.avatarFallbackText}>{children}</Text>
  </View>
);

interface ProjectTask {
  id: string;
  title: string;
  description: string;
  status: string;
  assignedTo?: string;
  priority: string;
  estimatedHours: number;
  projectId: string;
  userStoryId?: string;
  aiAssigned?: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

interface ProjectBoardProps {
  projectId: string;
  tasks: ProjectTask[];
  members: User[];
  onUpdate: () => void;
}

export function ProjectBoard({ projectId, tasks, members, onUpdate }: ProjectBoardProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const { logChange } = useProjectHistory();
  const [selectedTask, setSelectedTask] = useState<ProjectTask | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [moveTaskModal, setMoveTaskModal] = useState<{
    visible: boolean;
    task: ProjectTask | null;
  }>({ visible: false, task: null });

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    try {
      // Obtener datos actuales de la tarea
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      const oldStatus = task.status;

      const response = await fetch(createApiUrl(`/tasks/${taskId}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        // Registrar el cambio en el historial
        if (user) {
          const statusLabels: Record<string, string> = {
            todo: "Por Hacer",
            in_progress: "En Progreso",
            done: "Completado"
          };

          await logChange(
            'task_status_changed',
            'task',
            taskId,
            `Estado de tarea cambiado: ${task.title}`,
            {
              title: task.title,
              oldValue: statusLabels[oldStatus] || oldStatus,
              newValue: statusLabels[newStatus] || newStatus
            },
            {
              projectId,
              userId: user.id,
              userAgent: 'ManageWise Mobile App',
              source: 'manual'
            }
          );
        }

        toast({
          title: "Tarea actualizada",
          description: "El estado de la tarea se ha actualizado correctamente",
        });
        onUpdate();
      }
    } catch (error) {
      console.error("Error updating task:", error);
      toast({
        title: "Error",
        description: "No se pudo actualizar la tarea",
        variant: "destructive",
      });
    }
  };

  const normalizeStatus = (status: string): "todo" | "in_progress" | "done" => {
    if (status === "pending" || status === "to_do" || status === "todo") return "todo";
    if (status === "in_progress" || status === "in-progress" || status === "active") return "in_progress";
    if (status === "done" || status === "completed" || status === "finished") return "done";
    return "todo";
  };

  const getUser = (userId: string) => {
    return members.find((u) => u.id === userId);
  };

  const columns = [
    { id: "todo", title: "Por Hacer", status: "todo" },
    { id: "in_progress", title: "En Progreso", status: "in_progress" },
    { id: "done", title: "Completado", status: "done" },
  ];

  const getTasksByNormalizedStatus = (normalizedStatus: string) => {
    return tasks.filter((t) => normalizeStatus(t.status) === normalizedStatus);
  };

  const handleTaskPress = (task: ProjectTask) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleTaskLongPress = (task: ProjectTask) => {
    setMoveTaskModal({ visible: true, task });
  };

  const handleMoveTask = (newStatus: string) => {
    if (moveTaskModal.task) {
      updateTaskStatus(moveTaskModal.task.id, newStatus);
      setMoveTaskModal({ visible: false, task: null });
    }
  };

  // Helper function for priority colors
  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
      case 'alta':
        return { backgroundColor: '#ef4444' };
      case 'medium':
      case 'media':
        return { backgroundColor: '#f59e0b' };
      case 'low':
      case 'baja':
        return { backgroundColor: '#10b981' };
      default:
        return { backgroundColor: '#6b7280' };
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Board Header */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Board del Proyecto</Text>
          <Text style={styles.headerDescription}>Gestiona las tareas con toque largo</Text>
        </View>
        <Badge variant="outline" style={styles.taskCountBadge}>
          <Text style={styles.taskCountText}>{tasks.length} tareas totales</Text>
        </Badge>
      </View>

      {/* Kanban Board */}
      <View style={styles.board}>
        {columns.map((column) => {
          const columnTasks = getTasksByNormalizedStatus(column.status);
          return (
            <View key={column.id} style={styles.column}>
              {/* Column Header */}
              <View style={styles.columnHeader}>
                <Text style={styles.columnTitle}>{column.title}</Text>
                <Badge variant="secondary" style={styles.columnBadge}>
                  <Text style={styles.columnBadgeText}>{columnTasks.length}</Text>
                </Badge>
              </View>

              {/* Column Content */}
              <ScrollView
                style={styles.columnContent}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.columnContentContainer}
              >
                {columnTasks.length === 0 ? (
                  <Card style={styles.emptyCard}>
                    <CardContent style={styles.emptyCardContent}>
                      <Text style={styles.emptyCardText}>
                        {column.id === "todo" ? "Toca largo en tareas para mover" : "No hay tareas"}
                      </Text>
                    </CardContent>
                  </Card>
                ) : (
                  columnTasks.map((task) => {
                    const assignedUser = getUser(task.assignedTo || "");
                    return (
                      <Card
                        key={task.id}
                        style={styles.taskCard}
                        onPress={() => handleTaskPress(task)}
                        onLongPress={() => handleTaskLongPress(task)}
                      >
                        <CardContent style={styles.taskCardContent}>
                          <View style={styles.taskHeader}>
                            <View style={styles.taskTitleContainer}>
                              <Ionicons
                                name="menu-outline"
                                size={12}
                                color="#6b7280"
                                style={styles.dragHandle}
                              />
                              <Text style={styles.taskTitle} numberOfLines={2}>
                                {task.title}
                              </Text>
                            </View>
                            <View style={styles.taskIndicators}>
                              {task.aiAssigned && (
                                <Badge variant="secondary" style={styles.aiBadge}>
                                  <Ionicons name="sparkles" size={10} color="#6b7280" />
                                </Badge>
                              )}
                              <View style={[styles.priorityDot, getPriorityColor(task.priority)]} />
                            </View>
                          </View>

                          <Text style={styles.taskDescription} numberOfLines={2}>
                            {task.description}
                          </Text>

                          <View style={styles.taskFooter}>
                            <View style={styles.assignedUser}>
                              {assignedUser ? (
                                <>
                                  <Avatar style={styles.userAvatar}>
                                    <AvatarImage source={assignedUser.avatar} alt={assignedUser.name} />
                                    <AvatarFallback style={styles.userAvatarFallback}>
                                      {assignedUser.name
                                        .split(" ")
                                        .map((n: string) => n[0])
                                        .join("")}
                                    </AvatarFallback>
                                  </Avatar>
                                  <Text style={styles.userName} numberOfLines={1}>
                                    {assignedUser.name}
                                  </Text>
                                </>
                              ) : (
                                <Text style={styles.unassignedText}>Sin asignar</Text>
                              )}
                            </View>

                            <View style={styles.estimatedTime}>
                              <Ionicons name="time-outline" size={12} color="#6b7280" />
                              <Text style={styles.estimatedTimeText}>
                                {task.estimatedHours}h
                              </Text>
                            </View>
                          </View>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </ScrollView>
            </View>
          );
        })}
      </View>

      {/* Task Detail Modal */}
      <TaskDetailModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        task={selectedTask}
        members={members}
        onUpdate={onUpdate}
      />

      {/* Move Task Modal */}
      <Modal
        visible={moveTaskModal.visible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setMoveTaskModal({ visible: false, task: null })}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Mover tarea: {moveTaskModal.task?.title}
            </Text>
            <Text style={styles.modalDescription}>
              Selecciona la nueva columna para esta tarea
            </Text>

            <View style={styles.modalButtons}>
              {columns.map((column) => (
                <TouchableOpacity
                  key={column.id}
                  style={[
                    styles.modalButton,
                    moveTaskModal.task &&
                    normalizeStatus(moveTaskModal.task.status) === column.status &&
                    styles.modalButtonActive
                  ]}
                  onPress={() => handleMoveTask(column.status)}
                >
                  <Text style={styles.modalButtonText}>{column.title}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => setMoveTaskModal({ visible: false, task: null })}
            >
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Empty State for no tasks */}
      {tasks.length === 0 && (
        <Card style={styles.noTasksCard}>
          <CardContent style={styles.noTasksContent}>
            <View style={styles.noTasksIcon}>
              <Ionicons name="grid-outline" size={32} color="#6b7280" />
            </View>
            <Text style={styles.noTasksTitle}>No hay tareas en este proyecto</Text>
            <Text style={styles.noTasksDescription}>
              Las tareas aparecerán aquí una vez que se creen desde los sprints o user stories
            </Text>
          </CardContent>
        </Card>
      )}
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
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    padding: 16,
    paddingBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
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
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarFallbackText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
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
  taskCountBadge: {
    marginLeft: 16,
  },
  taskCountText: {
    fontSize: 12,
    color: '#6b7280',
  },
  board: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  column: {
    flex: 1,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  columnHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  columnTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  columnBadge: {
    backgroundColor: '#e5e7eb',
  },
  columnBadgeText: {
    fontSize: 12,
    color: '#6b7280',
  },
  columnContent: {
    flex: 1,
  },
  columnContentContainer: {
    padding: 8,
  },
  emptyCard: {
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: '#d1d5db',
    margin: 8,
  },
  emptyCardContent: {
    padding: 32,
    alignItems: 'center',
  },
  emptyCardText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  taskCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
    margin: 4,
  },
  taskCardContent: {
    padding: 12,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskTitleContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  dragHandle: {
    marginRight: 8,
    marginTop: 2,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
  },
  taskIndicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  aiBadge: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  taskDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assignedUser: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    marginRight: 8,
  },
  userAvatarFallback: {
    backgroundColor: '#3b82f6',
  },
  userName: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1,
  },
  unassignedText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  estimatedTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  estimatedTimeText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    width: '80%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 20,
  },
  modalButtons: {
    gap: 12,
  },
  modalButton: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  modalButtonActive: {
    backgroundColor: '#dbeafe',
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  modalButtonText: {
    fontSize: 16,
    color: '#374151',
  },
  modalCancelButton: {
    marginTop: 16,
    padding: 16,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    color: '#6b7280',
  },
  noTasksCard: {
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: '#d1d5db',
    margin: 16,
  },
  noTasksContent: {
    padding: 64,
    alignItems: 'center',
  },
  noTasksIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  noTasksTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  noTasksDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
});