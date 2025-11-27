import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { useAuth } from '../../providers/AuthProvider';
import { createApiUrl } from '../../../infrastructure/services/api-config';
import { getPriorityColors, getStatusColors, getStatusLabel } from '../../utils/ui-helpers';

const { width, height } = Dimensions.get('window');

interface TaskDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: {
    id: string;
    title: string;
    description: string;
    status: string;
    assignedTo?: string;
    priority: string;
    estimatedHours: number;
    projectId?: string;
    userStoryId?: string;
    aiAssigned?: boolean;
    dueDate?: string;
    createdAt?: string;
  } | null;
  members: Array<{
    id: string;
    name: string;
    email?: string;
    role?: string;
    avatar?: string;
  }>;
  onUpdate: () => void;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
}

interface ActivityItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: string;
  details: string;
  createdAt: string;
}

// Custom components
const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const CardHeader = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.cardHeader}>{children}</View>
);

const CardContent = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.cardContent}>{children}</View>
);

const CardTitle = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <Text style={[styles.cardTitle, style]}>{children}</Text>
);

const Badge = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.badge, style]}>{children}</View>
);

const Avatar = ({ children, size = 32, style }: { children: React.ReactNode; size?: number; style?: any }) => (
  <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, style]}>
    {children}
  </View>
);

const AvatarFallback = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.avatarFallback, style]}>
    <Text style={styles.avatarFallbackText}>{children}</Text>
  </View>
);

const Button = ({
  children,
  onPress,
  variant = 'default',
  size = 'default',
  disabled,
  style
}: {
  children: React.ReactNode;
  onPress: () => void;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'default';
  disabled?: boolean;
  style?: any;
}) => (
  <TouchableOpacity
    style={[
      styles.button,
      variant === 'outline' && styles.buttonOutline,
      variant === 'ghost' && styles.buttonGhost,
      size === 'sm' && styles.buttonSm,
      disabled && styles.buttonDisabled,
      style,
    ]}
    onPress={onPress}
    disabled={disabled}
  >
    {children}
  </TouchableOpacity>
);

const Tabs = ({ children, defaultValue, value, onValueChange }: {
  children: React.ReactNode;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}) => {
  const [activeTab, setActiveTab] = useState(defaultValue || value || '');

  useEffect(() => {
    if (value !== undefined) {
      setActiveTab(value);
    }
  }, [value]);

  const handleTabChange = (newValue: string) => {
    setActiveTab(newValue);
    onValueChange?.(newValue);
  };

  return (
    <View style={styles.tabs}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as any, { activeTab, onTabChange: handleTabChange })
          : child
      )}
    </View>
  );
};

const TabsList = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.tabsList, style]}>{children}</View>
);

const TabsTrigger = ({
  children,
  value,
  activeTab,
  onTabChange
}: {
  children: React.ReactNode;
  value: string;
  activeTab?: string;
  onTabChange?: (value: string) => void;
}) => (
  <TouchableOpacity
    style={[styles.tabsTrigger, activeTab === value && styles.tabsTriggerActive]}
    onPress={() => onTabChange?.(value)}
  >
    {children}
  </TouchableOpacity>
);

const TabsContent = ({
  children,
  value,
  activeTab
}: {
  children: React.ReactNode;
  value: string;
  activeTab?: string;
}) => {
  if (activeTab !== value) return null;
  return <View style={styles.tabsContent}>{children}</View>;
};

const Select = ({
  children,
  value,
  onValueChange
}: {
  children: React.ReactNode;
  value?: string;
  onValueChange?: (value: string) => void;
}) => {
  return (
    <View style={styles.select}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as any, { selectedValue: value, onValueChange })
          : child
      )}
    </View>
  );
};

const SelectTrigger = ({ children, selectedValue, onValueChange }: {
  children: React.ReactNode;
  selectedValue?: string;
  onValueChange?: (value: string) => void;
}) => (
  <TouchableOpacity style={styles.selectTrigger}>
    {children}
  </TouchableOpacity>
);

const SelectValue = ({ children, placeholder }: { children?: React.ReactNode; placeholder?: string }) => (
  <View style={styles.selectValue}>
    {children || <Text style={styles.selectPlaceholder}>{placeholder}</Text>}
  </View>
);

const SelectContent = ({
  children,
  selectedValue,
  onValueChange
}: {
  children: React.ReactNode;
  selectedValue?: string;
  onValueChange?: (value: string) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.selectTrigger}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text>Seleccionar...</Text>
        <Ionicons name={isOpen ? "chevron-up" : "chevron-down"} size={16} color="#6b7280" />
      </TouchableOpacity>

      {isOpen && (
        <View style={styles.selectContent}>
          {React.Children.map(children, (child) =>
            React.isValidElement(child)
              ? React.cloneElement(child as any, {
                  selectedValue,
                  onValueChange: (value: string) => {
                    onValueChange?.(value);
                    setIsOpen(false);
                  }
                })
              : child
          )}
        </View>
      )}
    </>
  );
};

const SelectItem = ({
  children,
  value,
  selectedValue,
  onValueChange
}: {
  children: React.ReactNode;
  value: string;
  selectedValue?: string;
  onValueChange?: (value: string) => void;
}) => (
  <TouchableOpacity
    style={[styles.selectItem, selectedValue === value && styles.selectItemSelected]}
    onPress={() => onValueChange?.(value)}
  >
    {children}
  </TouchableOpacity>
);

export function TaskDetailModal({ open, onOpenChange, task, members, onUpdate }: TaskDetailModalProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [localTask, setLocalTask] = useState(task);
  const [activeTab, setActiveTab] = useState('comments');

  // Helper function to update task fields
  const updateTaskField = async (field: Partial<NonNullable<typeof localTask>>, successMessage: string) => {
    if (!localTask) return false;

    try {
      const response = await fetch(createApiUrl(`/tasks/${localTask.id}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(field),
      });

      if (response.ok) {
        // Update local state immediately
        setLocalTask(prev => prev ? { ...prev, ...field } : prev);

        toast({
          title: successMessage,
          description: 'Los cambios se han guardado correctamente',
        });
        onUpdate();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating task:', error);
      toast({
        title: 'Error',
        description: 'No se pudieron guardar los cambios',
        variant: 'destructive',
      });
      return false;
    }
  };

  useEffect(() => {
    if (task && open) {
      setLocalTask(task);
      setEditedTitle(task.title);
      setEditedDescription(task.description || '');
      fetchComments();
      fetchActivities();
    }
  }, [task, open]);

  useEffect(() => {
    setLocalTask(task);
  }, [task]);

  const fetchComments = async () => {
    if (!localTask) return;
    try {
      const response = await fetch(createApiUrl(`/tasks/${localTask.id}/comments`));
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const fetchActivities = async () => {
    if (!localTask) return;
    try {
      const response = await fetch(createApiUrl(`/tasks/${localTask.id}/activities`));
      if (response.ok) {
        const data = await response.json();
        setActivities(data);
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  const handleSaveChanges = async () => {
    const success = await updateTaskField(
      { title: editedTitle, description: editedDescription },
      'Tarea actualizada'
    );
    if (success) {
      setIsEditing(false);
    }
  };

  const handleAssignUser = async (userId: string) => {
    const assignedToValue = userId === 'unassigned' ? null : userId;
    await updateTaskField(
      { assignedTo: assignedToValue || undefined },
      'Asignación actualizada'
    );
  };

  const handleUpdatePriority = async (priority: string) => {
    await updateTaskField({ priority }, 'Prioridad actualizada');
  };

  const handleAddComment = async () => {
    if (!localTask || !newComment.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await fetch(createApiUrl(`/tasks/${localTask.id}/comments`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: newComment,
          userId: user?.id || 'current-user-id',
        }),
      });

      if (response.ok) {
        setNewComment('');
        fetchComments();
        toast({
          title: 'Comentario añadido',
          description: 'Tu comentario se ha publicado',
        });
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      toast({
        title: 'Error',
        description: 'No se pudo añadir el comentario',
        variant: 'destructive',
      });
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const assignedUser = localTask?.assignedTo ? members.find(m => m.id === localTask.assignedTo) : null;

  if (!localTask) return null;

  return (
    <Modal
      visible={open}
      onRequestClose={() => onOpenChange(false)}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <View style={styles.headerContent}>
            {isEditing ? (
              <View style={styles.editContainer}>
                <TextInput
                  value={editedTitle}
                  onChangeText={setEditedTitle}
                  style={styles.editTitleInput}
                  placeholder="Título de la tarea"
                />
                <View style={styles.editButtons}>
                  <Button onPress={handleSaveChanges}>
                    <Ionicons name="checkmark" size={16} color="#ffffff" />
                    <Text style={styles.buttonText}>Guardar</Text>
                  </Button>
                  <Button variant="outline" onPress={() => setIsEditing(false)}>
                    <Ionicons name="close" size={16} color="#374151" />
                    <Text style={styles.buttonOutlineText}>Cancelar</Text>
                  </Button>
                </View>
              </View>
            ) : (
              <View style={styles.titleContainer}>
                <Text style={styles.modalTitle}>{localTask.title}</Text>
                <Button variant="ghost" onPress={() => setIsEditing(true)}>
                  <Ionicons name="pencil" size={16} color="#6b7280" />
                </Button>
                {localTask.aiAssigned && (
                  <Badge>
                    <Ionicons name="sparkles" size={12} color="#6b7280" />
                    <Text style={styles.badgeText}>IA</Text>
                  </Badge>
                )}
              </View>
            )}
          </View>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => onOpenChange(false)}
          >
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          {/* Description */}
          <Card style={styles.sectionCard}>
            <CardHeader>
              <CardTitle>
                <Ionicons name="document-text-outline" size={16} color="#374151" />
                <Text style={styles.cardTitleText}>Descripción</Text>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <TextInput
                  value={editedDescription}
                  onChangeText={setEditedDescription}
                  style={styles.descriptionInput}
                  placeholder="Añadir una descripción más detallada..."
                  multiline
                  textAlignVertical="top"
                />
              ) : (
                <Text style={styles.descriptionText}>
                  {localTask.description || 'Sin descripción'}
                </Text>
              )}
            </CardContent>
          </Card>

          {/* Comments and Activity Tabs */}
          <Card style={styles.sectionCard}>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="comments">
                  <Ionicons name="chatbubble-outline" size={16} color={activeTab === 'comments' ? '#3b82f6' : '#6b7280'} />
                  <Text style={[styles.tabText, activeTab === 'comments' && styles.tabTextActive]}>
                    Comentarios ({comments.length})
                  </Text>
                </TabsTrigger>
                <TabsTrigger value="activity">
                  <Ionicons name="time-outline" size={16} color={activeTab === 'activity' ? '#3b82f6' : '#6b7280'} />
                  <Text style={[styles.tabText, activeTab === 'activity' && styles.tabTextActive]}>
                    Actividad ({activities.length})
                  </Text>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="comments">
                {/* Add Comment */}
                <View style={styles.addCommentContainer}>
                  <Avatar size={32}>
                    <AvatarFallback>
                      {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <View style={styles.commentInputContainer}>
                    <TextInput
                      value={newComment}
                      onChangeText={setNewComment}
                      style={styles.commentInput}
                      placeholder="Escribe un comentario..."
                      multiline
                      textAlignVertical="top"
                    />
                    <Button
                      onPress={handleAddComment}
                      disabled={!newComment.trim() || isSubmittingComment}
                      size="sm"
                    >
                      <Ionicons name="send" size={14} color="#ffffff" />
                      <Text style={styles.buttonText}>Comentar</Text>
                    </Button>
                  </View>
                </View>

                {/* Comments List */}
                <ScrollView style={styles.commentsList} showsVerticalScrollIndicator={false}>
                  {comments.length === 0 ? (
                    <Text style={styles.emptyText}>No hay comentarios aún</Text>
                  ) : (
                    comments.map((comment) => (
                      <View key={comment.id} style={styles.commentItem}>
                        <Avatar size={32}>
                          <AvatarFallback>{comment.userName[0]}</AvatarFallback>
                        </Avatar>
                        <View style={styles.commentContent}>
                          <View style={styles.commentHeader}>
                            <Text style={styles.commentAuthor}>{comment.userName}</Text>
                            <Text style={styles.commentDate}>
                              {formatDate(comment.createdAt)}
                            </Text>
                          </View>
                          <Text style={styles.commentText}>{comment.content}</Text>
                        </View>
                      </View>
                    ))
                  )}
                </ScrollView>
              </TabsContent>

              <TabsContent value="activity">
                <ScrollView style={styles.activityList} showsVerticalScrollIndicator={false}>
                  {activities.length === 0 ? (
                    <Text style={styles.emptyText}>No hay actividad registrada</Text>
                  ) : (
                    activities.map((activity) => (
                      <View key={activity.id} style={styles.activityItem}>
                        <Avatar size={24}>
                          <AvatarFallback>{activity.userName[0]}</AvatarFallback>
                        </Avatar>
                        <View style={styles.activityContent}>
                          <Text style={styles.activityText}>
                            <Text style={styles.activityAuthor}>{activity.userName}</Text>
                            {' '}{activity.action}{' '}
                            <Text style={styles.activityDetails}>{activity.details}</Text>
                          </Text>
                          <Text style={styles.activityDate}>
                            {formatDate(activity.createdAt)}
                          </Text>
                        </View>
                      </View>
                    ))
                  )}
                </ScrollView>
              </TabsContent>
            </Tabs>
          </Card>

          {/* Sidebar Information */}
          <View style={styles.sidebar}>
            {/* Status */}
            <Card style={styles.infoCard}>
              <CardHeader>
                <CardTitle>Estado</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge style={{ backgroundColor: getStatusColors(localTask.status).bg }}>
                  <Text style={[styles.statusText, { color: getStatusColors(localTask.status).text }]}>
                    {getStatusLabel(localTask.status)}
                  </Text>
                </Badge>
              </CardContent>
            </Card>

            {/* Assigned To */}
            <Card style={styles.infoCard}>
              <CardHeader>
                <CardTitle>
                  <Ionicons name="person-outline" size={16} color="#374151" />
                  <Text style={styles.cardTitleText}>Asignado a</Text>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={localTask.assignedTo || 'unassigned'} onValueChange={handleAssignUser}>
                  <SelectContent>
                    <SelectItem value="unassigned">
                      <Text>Sin asignar</Text>
                    </SelectItem>
                    {members.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        <View style={styles.memberItem}>
                          <Avatar size={20}>
                            <AvatarFallback>{member.name[0]}</AvatarFallback>
                          </Avatar>
                          <Text>{member.name}</Text>
                        </View>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Priority */}
            <Card style={styles.infoCard}>
              <CardHeader>
                <CardTitle>
                  <Ionicons name="flag-outline" size={16} color="#374151" />
                  <Text style={styles.cardTitleText}>Prioridad</Text>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={localTask.priority} onValueChange={handleUpdatePriority}>
                  <SelectContent>
                    <SelectItem value="high">
                      <View style={styles.priorityItem}>
                        <View style={styles.priorityDotHigh} />
                        <Text>Alta</Text>
                      </View>
                    </SelectItem>
                    <SelectItem value="medium">
                      <View style={styles.priorityItem}>
                        <View style={styles.priorityDotMedium} />
                        <Text>Media</Text>
                      </View>
                    </SelectItem>
                    <SelectItem value="low">
                      <View style={styles.priorityItem}>
                        <View style={styles.priorityDotLow} />
                        <Text>Baja</Text>
                      </View>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Estimated Hours */}
            <Card style={styles.infoCard}>
              <CardHeader>
                <CardTitle>
                  <Ionicons name="time-outline" size={16} color="#374151" />
                  <Text style={styles.cardTitleText}>Tiempo estimado</Text>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Text style={styles.infoText}>{localTask.estimatedHours}h</Text>
              </CardContent>
            </Card>

            {/* Due Date */}
            {localTask.dueDate && (
              <Card style={styles.infoCard}>
                <CardHeader>
                  <CardTitle>
                    <Ionicons name="calendar-outline" size={16} color="#374151" />
                    <Text style={styles.cardTitleText}>Fecha límite</Text>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Text style={styles.infoText}>{formatDate(localTask.dueDate)}</Text>
                </CardContent>
              </Card>
            )}

            {/* Created */}
            {localTask.createdAt && (
              <Card style={styles.infoCard}>
                <CardHeader>
                  <CardTitle>Creado</CardTitle>
                </CardHeader>
                <CardContent>
                  <Text style={styles.infoTextMuted}>{formatDate(localTask.createdAt)}</Text>
                </CardContent>
              </Card>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  headerContent: {
    flex: 1,
    marginRight: 16,
  },
  editContainer: {
    gap: 12,
  },
  editTitleInput: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
  },
  closeButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  sectionCard: {
    marginBottom: 16,
  },
  card: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  cardHeader: {
    padding: 16,
    paddingBottom: 12,
  },
  cardContent: {
    padding: 16,
    paddingTop: 0,
  },
  cardTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  descriptionInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
    fontSize: 14,
    color: '#374151',
  },
  descriptionText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  tabs: {
    // Container for tabs
  },
  tabsList: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tabsTrigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
  },
  tabsTriggerActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  tabsContent: {
    padding: 16,
  },
  tabText: {
    fontSize: 14,
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#3b82f6',
    fontWeight: '500',
  },
  addCommentContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  commentInputContainer: {
    flex: 1,
    gap: 8,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    fontSize: 14,
    color: '#374151',
  },
  commentsList: {
    maxHeight: 300,
  },
  commentItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  commentDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  commentText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  activityList: {
    maxHeight: 400,
  },
  activityItem: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  activityAuthor: {
    fontWeight: '500',
  },
  activityDetails: {
    color: '#6b7280',
  },
  activityDate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingVertical: 32,
  },
  sidebar: {
    gap: 12,
  },
  infoCard: {
    marginBottom: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  select: {
    // Container for select
  },
  selectTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    padding: 8,
    backgroundColor: '#ffffff',
  },
  selectValue: {
    // Container for select value
  },
  selectPlaceholder: {
    fontSize: 14,
    color: '#6b7280',
  },
  selectContent: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    marginTop: 4,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  selectItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  selectItemSelected: {
    backgroundColor: '#f3f4f6',
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priorityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priorityDotHigh: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ef4444',
  },
  priorityDotMedium: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#f59e0b',
  },
  priorityDotLow: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10b981',
  },
  infoText: {
    fontSize: 14,
    color: '#374151',
  },
  infoTextMuted: {
    fontSize: 14,
    color: '#6b7280',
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
    fontSize: 14,
    fontWeight: 'bold',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  buttonOutline: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },
  buttonSm: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  buttonOutlineText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
  },
});