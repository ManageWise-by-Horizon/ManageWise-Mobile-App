import React, { useState, useEffect } from "react"
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, FlatList } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useToast } from "../../hooks/use-toast"
import { createApiUrl } from "../../../infrastructure/services/api-config"
import { apiRequestJson } from "../../../infrastructure/services/api-config"
import { getPriorityColors, getStatusColors, getStatusLabel } from "../../utils/ui-helpers"

interface UserStory {
  id: string
  title: string
  description: string
  acceptanceCriteria: string[]
  priority: "high" | "medium" | "low" | "Alta" | "Media" | "Baja"
  storyPoints: number
  status: string
  projectId: string
  createdBy: string
  createdAt: string
  aiGenerated?: boolean
  qualityMetrics?: {
    bleu: number
    rouge: number
  }
}

interface Task {
  id: string
  title: string
  description: string
  status: "todo" | "in_progress" | "done"
  priority: "high" | "medium" | "low"
  assignedTo?: string
  estimatedHours: number
  userStoryId?: string
  projectId: string
  sprintId?: string
  createdAt: string
  aiAssigned?: boolean
}

interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

interface UserStoryDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userStory: UserStory | null
  projectId: string
}

export function UserStoryDetailModal({
  open,
  onOpenChange,
  userStory,
  projectId
}: UserStoryDetailModalProps) {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<Task[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (open && userStory) {
      fetchRelatedData()
    }
  }, [open, userStory])

  const fetchRelatedData = async () => {
    if (!userStory) return

    setIsLoading(true)
    try {
      // Fetch tasks and users in parallel
      const [allTasks, usersData] = await Promise.all([
        apiRequestJson(createApiUrl('/tasks')),
        apiRequestJson(createApiUrl('/users'))
      ])

      // Filter tasks that belong to this user story
      const relatedTasks = (allTasks as Task[]).filter((task: Task) =>
        task.userStoryId === userStory.id
      )

      setTasks(relatedTasks)
      setUsers(usersData as User[])
    } catch (error) {
      console.error("Error fetching related data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos relacionados",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getUser = (userId: string) => {
    return users.find(u => u.id === userId)
  }

  const tasksByStatus = {
    todo: tasks.filter(t => t.status === "todo"),
    in_progress: tasks.filter(t => t.status === "in_progress"),
    done: tasks.filter(t => t.status === "done"),
  }

  const totalHours = tasks.reduce((sum, task) => sum + task.estimatedHours, 0)
  const completedHours = tasksByStatus.done.reduce((sum, task) => sum + task.estimatedHours, 0)
  const progressPercentage = totalHours > 0 ? (completedHours / totalHours) * 100 : 0

  if (!userStory) return null

  const priorityColors = getPriorityColors(userStory.priority)

  const renderCriteriaItem = ({ item, index }: { item: string; index: number }) => (
    <View key={index} style={styles.criteriaItem}>
      <Ionicons name="checkmark-circle" size={16} color="#28a745" />
      <Text style={styles.criteriaText}>{item}</Text>
    </View>
  )

  const renderTaskItem = ({ item }: { item: Task }) => {
    const assignedUser = getUser(item.assignedTo || "")
    const statusColors = getStatusColors(item.status)
    return (
      <View style={styles.taskCard}>
        <View style={styles.taskHeader}>
          <Text style={styles.taskTitle} numberOfLines={1}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
            <Text style={[styles.statusText, { color: statusColors.text }]}>{getStatusLabel(item.status)}</Text>
          </View>
        </View>
        <Text style={styles.taskDescription} numberOfLines={2}>{item.description}</Text>
        <View style={styles.taskFooter}>
          <View style={styles.assigned}>
            {assignedUser ? (
              <>
                <Ionicons name="person" size={12} color="#666" />
                <Text style={styles.assignedText}>{assignedUser.name}</Text>
              </>
            ) : (
              <Text style={styles.unassignedText}>Sin asignar</Text>
            )}
          </View>
          <View style={styles.hours}>
            <Ionicons name="time" size={12} color="#666" />
            <Text style={styles.hoursText}>{item.estimatedHours}h</Text>
          </View>
        </View>
      </View>
    )
  }

  return (
    <Modal visible={open} animationType="slide" transparent={true} onRequestClose={() => onOpenChange(false)}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <View style={styles.badges}>
                  <View style={[styles.badge, { backgroundColor: priorityColors.bg }]}>
                    <Text style={[styles.badgeText, { color: priorityColors.text }]}>
                      {userStory.priority === "high" ? "Alta" : userStory.priority === "medium" ? "Media" : "Baja"}
                    </Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{userStory.storyPoints} pts</Text>
                  </View>
                  {userStory.aiGenerated && (
                    <View style={styles.badgeAI}>
                      <Ionicons name="sparkles" size={12} color="#fff" />
                      <Text style={styles.badgeText}>IA</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.title}>{userStory.title}</Text>
                <Text style={styles.description}>{userStory.description}</Text>
              </View>
              <TouchableOpacity onPress={() => onOpenChange(false)} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              {/* Progress Overview */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitle}>
                    <Ionicons name="trending-up" size={20} color="#007bff" />
                    <Text style={styles.cardTitleText}>Progreso General</Text>
                  </View>
                </View>
                <View style={styles.cardContent}>
                  <View style={styles.stats}>
                    <View style={styles.stat}>
                      <Text style={styles.statNumber}>{tasksByStatus.todo.length}</Text>
                      <Text style={styles.statLabel}>Por Hacer</Text>
                    </View>
                    <View style={styles.stat}>
                      <Text style={[styles.statNumber, { color: '#007bff' }]}>{tasksByStatus.in_progress.length}</Text>
                      <Text style={styles.statLabel}>En Progreso</Text>
                    </View>
                    <View style={styles.stat}>
                      <Text style={[styles.statNumber, { color: '#28a745' }]}>{tasksByStatus.done.length}</Text>
                      <Text style={styles.statLabel}>Completado</Text>
                    </View>
                  </View>
                  <View style={styles.progress}>
                    <View style={styles.progressHeader}>
                      <Text style={styles.progressLabel}>Progreso</Text>
                      <Text style={styles.progressPercent}>{progressPercentage.toFixed(0)}%</Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
                    </View>
                    <View style={styles.progressFooter}>
                      <Text style={styles.progressText}>{completedHours}h completadas</Text>
                      <Text style={styles.progressText}>{totalHours}h totales</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Acceptance Criteria */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitle}>
                    <Ionicons name="checkmark-circle" size={20} color="#28a745" />
                    <Text style={styles.cardTitleText}>Criterios de Aceptación</Text>
                  </View>
                </View>
                <View style={styles.cardContent}>
                  <FlatList
                    data={userStory.acceptanceCriteria}
                    renderItem={renderCriteriaItem}
                    keyExtractor={(item, index) => index.toString()}
                    scrollEnabled={false}
                  />
                </View>
              </View>

              {/* Related Tasks */}
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.taskCardHeader}>
                    <View style={styles.cardTitle}>
                      <Ionicons name="locate" size={20} color="#007bff" />
                      <Text style={styles.cardTitleText}>Tasks Relacionadas ({tasks.length})</Text>
                    </View>
                    <TouchableOpacity style={styles.addButton}>
                      <Ionicons name="add" size={16} color="#007bff" />
                      <Text style={styles.addButtonText}>Nueva Task</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.cardContent}>
                  {isLoading ? (
                    <View style={styles.loading}>
                      <ActivityIndicator size="large" color="#007bff" />
                      <Text style={styles.loadingText}>Cargando tasks...</Text>
                    </View>
                  ) : tasks.length === 0 ? (
                    <View style={styles.empty}>
                      <Ionicons name="alert-circle" size={48} color="#ccc" />
                      <Text style={styles.emptyText}>No hay tasks relacionadas</Text>
                      <TouchableOpacity style={styles.createButton}>
                        <Ionicons name="add" size={16} color="#007bff" />
                        <Text style={styles.createButtonText}>Crear primera task</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <FlatList
                      data={tasks}
                      renderItem={renderTaskItem}
                      keyExtractor={(item) => item.id}
                      scrollEnabled={false}
                    />
                  )}
                </View>
              </View>

              {/* Quality Metrics */}
              {userStory.aiGenerated && userStory.qualityMetrics && (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardTitle}>
                      <Ionicons name="sparkles" size={20} color="#007bff" />
                      <Text style={styles.cardTitleText}>Métricas de Calidad IA</Text>
                    </View>
                  </View>
                  <View style={styles.cardContent}>
                    <View style={styles.metrics}>
                      <View style={styles.metric}>
                        <Text style={styles.metricValue}>{(userStory.qualityMetrics.bleu * 100).toFixed(1)}%</Text>
                        <Text style={styles.metricLabel}>BLEU Score</Text>
                      </View>
                      <View style={styles.metric}>
                        <Text style={styles.metricValue}>{(userStory.qualityMetrics.rouge * 100).toFixed(1)}%</Text>
                        <Text style={styles.metricLabel}>ROUGE Score</Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 8,
    width: '95%',
    maxHeight: '90%',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerContent: {
    flex: 1,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  badgeAI: {
    backgroundColor: '#6c757d',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#666',
  },
  closeButton: {
    padding: 8,
  },
  content: {
    gap: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    marginBottom: 12,
  },
  cardTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitleText: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  cardContent: {
    gap: 12,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  progress: {
    gap: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: 14,
  },
  progressPercent: {
    fontSize: 14,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007bff',
    borderRadius: 4,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 12,
    color: '#666',
  },
  criteriaItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  criteriaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  taskCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#007bff',
    marginLeft: 4,
  },
  loading: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  empty: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    marginBottom: 16,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderWidth: 1,
    borderColor: '#007bff',
    borderRadius: 4,
  },
  createButtonText: {
    color: '#007bff',
    marginLeft: 4,
  },
  taskCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assigned: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assignedText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  unassignedText: {
    fontSize: 12,
    color: '#999',
  },
  hours: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hoursText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  metrics: {
    flexDirection: 'row',
    gap: 16,
  },
  metric: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
})