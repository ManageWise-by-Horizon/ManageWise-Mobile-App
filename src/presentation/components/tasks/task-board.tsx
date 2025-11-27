import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { useAuth } from '../../providers/AuthProvider';
import { createApiUrl } from '../../../infrastructure/services/api-config';
import { getPriorityColors } from '../../utils/ui-helpers';
import { TaskDetailModal } from './task-detail-modal';

const { width } = Dimensions.get('window');

interface Task {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done";
  assignedTo: string;
  priority: string;
  estimatedHours: number;
  aiAssigned?: boolean;
}

interface TaskBoardProps {
  tasks: Task[];
  onUpdate: () => void;
  projectId?: string;
}

// Custom components
const Card = ({ children, style, onPress }: { children: React.ReactNode; style?: any; onPress?: () => void }) => (
  <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.7}>
    {children}
  </TouchableOpacity>
);

const CardContent = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.cardContent, style]}>{children}</View>
);

const Badge = ({ children, variant, style }: { children: React.ReactNode; variant?: string; style?: any }) => (
  <View style={[styles.badge, variant === 'secondary' && styles.badgeSecondary, style]}>
    {children}
  </View>
);

const Avatar = ({ source, fallback, size = 32, style }: {
  source?: string;
  fallback: string;
  size?: number;
  style?: any;
}) => (
  <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, style]}>
    {source ? (
      <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#3b82f6' }]}>
        <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>{fallback}</Text>
      </View>
    ) : (
      <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#3b82f6' }]}>
        <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>{fallback}</Text>
      </View>
    )}
  </View>
);

const AvatarFallback = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.avatarFallback, style]}>
    <Text style={styles.avatarFallbackText}>{children}</Text>
  </View>
);

const AvatarImage = ({ source, alt }: { source: string; alt: string }) => (
  <View style={styles.avatarImage}>
    {/* In a real app, you'd use Image component here */}
    <Text style={styles.avatarImageText}>{alt}</Text>
  </View>
);

export function TaskBoard({ tasks, onUpdate, projectId }: TaskBoardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch(createApiUrl('/users'));
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("[v0] Error fetching users:", error);
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    // For now, we'll allow all users to update task status
    // In a real app, you'd check permissions here
    try {
      const response = await fetch(createApiUrl(`/tasks/${taskId}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        toast({
          title: "Estado actualizado",
          description: "La tarea ha sido movida exitosamente",
        });
        onUpdate();
      } else {
        toast({
          title: "Error",
          description: "No se pudo actualizar el estado de la tarea",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating task:", error);
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado de la tarea",
        variant: "destructive",
      });
    }
  };

  const getTasksByStatus = (status: string) => {
    return tasks.filter((t) => t.status === status);
  };

  const getUser = (userId: string) => {
    return users.find((u) => u.id === userId);
  };

  const columns = [
    { id: "todo", title: "Por Hacer", status: "todo", color: "#6b7280" },
    { id: "in_progress", title: "En Progreso", status: "in_progress", color: "#f59e0b" },
    { id: "done", title: "Completado", status: "done", color: "#10b981" },
  ];

  const handleTaskPress = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleMoveTask = (task: Task) => {
    const currentColumn = columns.find(col => col.status === task.status);
    const otherColumns = columns.filter(col => col.id !== currentColumn?.id);

    Alert.alert(
      "Mover Tarea",
      `¿A dónde quieres mover "${task.title}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        ...otherColumns.map(column => ({
          text: column.title,
          onPress: () => updateTaskStatus(task.id, column.status),
        })),
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.board}>
        {columns.map((column) => {
          const columnTasks = getTasksByStatus(column.status);
          const isSelected = selectedColumn === column.id;

          return (
            <View
              key={column.id}
              style={[
                styles.column,
                isSelected && styles.columnSelected,
                { borderColor: column.color }
              ]}
            >
              {/* Column Header */}
              <View style={styles.columnHeader}>
                <Text style={[styles.columnTitle, { color: column.color }]}>
                  {column.title}
                </Text>
                <Badge variant="secondary">
                  <Text style={styles.badgeText}>{columnTasks.length}</Text>
                </Badge>
              </View>

              {/* Tasks List */}
              <ScrollView
                style={styles.tasksScroll}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.tasksContainer}
              >
                {columnTasks.length === 0 ? (
                  <Card style={styles.emptyCard}>
                    <CardContent style={styles.emptyContent}>
                      <Text style={styles.emptyText}>No hay tareas</Text>
                    </CardContent>
                  </Card>
                ) : (
                  columnTasks.map((task) => {
                    const assignedUser = getUser(task.assignedTo);
                    return (
                      <Card
                        key={task.id}
                        style={styles.taskCard}
                        onPress={() => handleTaskPress(task)}
                      >
                        <CardContent style={styles.taskContent}>
                          <View style={styles.taskHeader}>
                            <View style={styles.taskTitleRow}>
                              <TouchableOpacity
                                style={styles.dragHandle}
                                onPress={() => handleMoveTask(task)}
                              >
                                <Ionicons name="menu" size={14} color="#6b7280" />
                              </TouchableOpacity>
                              <Text style={styles.taskTitle} numberOfLines={2}>
                                {task.title}
                              </Text>
                            </View>
                            {task.aiAssigned && (
                              <Badge variant="secondary" style={styles.aiBadge}>
                                <Ionicons name="sparkles" size={10} color="#6b7280" />
                              </Badge>
                            )}
                          </View>

                          <Text style={styles.taskDescription} numberOfLines={2}>
                            {task.description}
                          </Text>

                          <View style={styles.taskFooter}>
                            <View style={styles.assignedUser}>
                              {assignedUser && (
                                <Avatar
                                  size={20}
                                  fallback={assignedUser.name
                                    .split(" ")
                                    .map((n: string) => n[0])
                                    .join("")}
                                />
                              )}
                              <Text style={styles.userName} numberOfLines={1}>
                                {assignedUser?.name || 'Sin asignar'}
                              </Text>
                            </View>

                            <View style={styles.estimatedTime}>
                              <Ionicons name="time-outline" size={12} color="#6b7280" />
                              <Text style={styles.timeText}>{task.estimatedHours}h</Text>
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
        members={users}
        onUpdate={onUpdate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  board: {
    flexDirection: 'row',
    gap: 12,
    height: 500,
  },
  column: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#f9fafb',
    padding: 12,
  },
  columnSelected: {
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  columnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  columnTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  tasksScroll: {
    flex: 1,
  },
  tasksContainer: {
    gap: 8,
  },
  card: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 6,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardContent: {
    padding: 8,
  },
  emptyCard: {
    borderStyle: 'dashed',
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
  },
  emptyContent: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
  },
  taskCard: {
    marginBottom: 0,
  },
  taskContent: {
    padding: 12,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  taskTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    gap: 8,
  },
  dragHandle: {
    padding: 2,
    marginTop: 2,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    lineHeight: 18,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 4,
    paddingVertical: 2,
    marginLeft: 8,
  },
  taskDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
    lineHeight: 16,
  },
  taskFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  assignedUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  userName: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1,
  },
  estimatedTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  timeText: {
    fontSize: 12,
    color: '#6b7280',
  },
  badge: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeSecondary: {
    backgroundColor: '#f3f4f6',
  },
  badgeText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
  },
  avatarFallback: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  avatarFallbackText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  avatarImage: {
    // Placeholder for image
  },
  avatarImageText: {
    // Placeholder for image alt text
  },
  avatarText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
});