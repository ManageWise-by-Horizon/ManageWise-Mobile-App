import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../providers/AuthProvider';
import { createApiUrl } from '../../../infrastructure/services/api-config';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  assignedTo?: string;
  projectId: string;
  projectName?: string;
  estimatedHours: number;
  createdAt: string;
  updatedAt: string;
}

const TasksScreen: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'todo' | 'in_progress' | 'done'>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'due_date' | 'created'>('priority');

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(createApiUrl('/tasks'));
      if (response.ok) {
        const tasksData = await response.json();
        setTasks(tasksData);
      } else {
        Alert.alert('Error', 'No se pudieron cargar las tareas');
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
      Alert.alert('Error', 'Error al cargar las tareas');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortBy) {
      case 'priority': {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      case 'due_date':
        // For now, sort by created date as due date isn't implemented
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'created':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      default:
        return 0;
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo':
        return '#6b7280';
      case 'in_progress':
        return '#f59e0b';
      case 'done':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'todo':
        return 'Por Hacer';
      case 'in_progress':
        return 'En Progreso';
      case 'done':
        return 'Completada';
      default:
        return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#ef4444';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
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

  const handleTaskPress = (task: Task) => {
    // TODO: Navigate to task details
    Alert.alert('Tarea', `Detalles de: ${task.title}`);
  };

  const handleCreateTask = () => {
    // TODO: Navigate to create task screen
    Alert.alert('Próximamente', 'La funcionalidad para crear tareas estará disponible pronto');
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    try {
      const response = await fetch(createApiUrl(`/tasks/${taskId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        // Update local state
        setTasks(prevTasks =>
          prevTasks.map(task =>
            task.id === taskId ? { ...task, status: newStatus as any } : task
          )
        );
        Alert.alert('Éxito', 'Estado de la tarea actualizado');
      } else {
        Alert.alert('Error', 'No se pudo actualizar la tarea');
      }
    } catch (error) {
      console.error('Error updating task:', error);
      Alert.alert('Error', 'Error al actualizar la tarea');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Cargando tareas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Moderno */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="checkbox" size={28} color="#6366F1" />
          <Text style={styles.headerTitle}>Tareas ({sortedTasks.length})</Text>
        </View>
        <TouchableOpacity onPress={handleCreateTask} style={styles.createButton}>
          <Ionicons name="add" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.controls}>
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>Estado</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {[
              { key: 'all', label: 'Todas' },
              { key: 'todo', label: 'Por Hacer' },
              { key: 'in_progress', label: 'En Progreso' },
              { key: 'done', label: 'Completadas' },
            ].map((filterOption: any) => (
              <TouchableOpacity
                key={filterOption.key}
                style={[
                  styles.filterButton,
                  filter === filterOption.key && styles.filterButtonActive
                ]}
                onPress={() => setFilter(filterOption.key as any)}
              >
                <Text style={[
                  styles.filterButtonText,
                  filter === filterOption.key && styles.filterButtonTextActive
                ]}>
                  {filterOption.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Tasks List */}
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {sortedTasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="checkbox-outline" size={64} color="#d1d5db" />
          <Text style={styles.emptyTitle}>
            {filter === 'all' ? 'No tienes tareas' : `No hay tareas ${filter === 'todo' ? 'por hacer' : filter === 'in_progress' ? 'en progreso' : 'completadas'}`}
          </Text>
          <Text style={styles.emptyDescription}>
            {filter === 'all' ? 'Crea tu primera tarea para comenzar' : 'Cambia el filtro para ver otras tareas'}
          </Text>
          {filter === 'all' && (
            <Button onPress={handleCreateTask} style={styles.emptyButton}>
              <Text style={styles.emptyButtonText}>Crear Tarea</Text>
            </Button>
          )}
        </View>
      ) : (
        <View style={styles.tasksContainer}>
          {sortedTasks.map((task) => (
            <Card
              key={task.id}
              style={styles.taskCard}
              onPress={() => handleTaskPress(task)}
            >
              <CardContent style={styles.taskContent}>
                <View style={styles.taskHeader}>
                  <View style={styles.taskTitleContainer}>
                    <Text style={styles.taskTitle} numberOfLines={2}>
                      {task.title}
                    </Text>
                    <View style={styles.taskBadges}>
                      <Badge
                        style={[
                          styles.priorityBadge,
                          { backgroundColor: getPriorityColor(task.priority) }
                        ]}
                      >
                        <Text style={styles.priorityBadgeText}>
                          {getPriorityLabel(task.priority)}
                        </Text>
                      </Badge>
                      <Badge
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(task.status) }
                        ]}
                      >
                        <Text style={styles.statusBadgeText}>
                          {getStatusLabel(task.status)}
                        </Text>
                      </Badge>
                    </View>
                  </View>
                </View>

                <Text style={styles.taskDescription} numberOfLines={2}>
                  {task.description || 'Sin descripción'}
                </Text>

                <View style={styles.taskMeta}>
                  <View style={styles.metaItem}>
                    <Ionicons name="folder-outline" size={14} color="#6b7280" />
                    <Text style={styles.metaText}>
                      {task.projectName || 'Proyecto'}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={14} color="#6b7280" />
                    <Text style={styles.metaText}>
                      {task.estimatedHours}h
                    </Text>
                  </View>
                </View>

                {/* Quick Actions */}
                <View style={styles.taskActions}>
                  {task.status !== 'todo' && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.actionButtonSecondary]}
                      onPress={() => updateTaskStatus(task.id, 'todo')}
                    >
                      <Ionicons name="refresh-outline" size={14} color="#6b7280" />
                      <Text style={styles.actionButtonTextSecondary}>Reiniciar</Text>
                    </TouchableOpacity>
                  )}
                  {task.status !== 'in_progress' && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.actionButtonPrimary]}
                      onPress={() => updateTaskStatus(task.id, 'in_progress')}
                    >
                      <Ionicons name="play-outline" size={14} color="#ffffff" />
                      <Text style={styles.actionButtonTextPrimary}>Iniciar</Text>
                    </TouchableOpacity>
                  )}
                  {task.status !== 'done' && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.actionButtonSuccess]}
                      onPress={() => updateTaskStatus(task.id, 'done')}
                    >
                      <Ionicons name="checkmark-outline" size={14} color="#ffffff" />
                      <Text style={styles.actionButtonTextSuccess}>Completar</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 8,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  controls: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  controlGroup: {
    marginBottom: 12,
  },
  controlLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  filterScroll: {
    flexGrow: 0,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#3b82f6',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  emptyButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  tasksContainer: {
    padding: 20,
    paddingTop: 0,
  },
  taskCard: {
    marginBottom: 16,
    borderRadius: 12,
  },
  taskContent: {
    padding: 16,
  },
  taskHeader: {
    marginBottom: 8,
  },
  taskTitleContainer: {
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    lineHeight: 22,
  },
  taskBadges: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityBadgeText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
  },
  taskDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  taskMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  taskActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  actionButtonSecondary: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actionButtonPrimary: {
    backgroundColor: '#3b82f6',
  },
  actionButtonSuccess: {
    backgroundColor: '#10b981',
  },
  actionButtonTextSecondary: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    marginLeft: 4,
  },
  actionButtonTextPrimary: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
    marginLeft: 4,
  },
  actionButtonTextSuccess: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
    marginLeft: 4,
  },
});

export default TasksScreen;