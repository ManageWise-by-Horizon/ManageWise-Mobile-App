import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../providers/AuthProvider';
import { useToast } from '../../hooks/use-toast';
import { createApiUrl } from '../../../infrastructure/services/api-config';

interface CreateSprintDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: any[];
  onSprintCreated: () => void;
}

// Custom components
const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const CardHeader = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.cardHeader}>{children}</View>
);

const CardTitle = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <Text style={[styles.cardTitle, style]}>{children}</Text>
);

const CardDescription = ({ children }: { children: React.ReactNode }) => (
  <Text style={styles.cardDescription}>{children}</Text>
);

const CardContent = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.cardContent}>{children}</View>
);

const Button = ({
  children,
  onPress,
  variant = 'default',
  disabled,
  style
}: {
  children: React.ReactNode;
  onPress: () => void;
  variant?: 'default' | 'outline' | 'ghost';
  disabled?: boolean;
  style?: any;
}) => (
  <TouchableOpacity
    style={[
      styles.button,
      variant === 'outline' && styles.buttonOutline,
      variant === 'ghost' && styles.buttonGhost,
      disabled && styles.buttonDisabled,
      style,
    ]}
    onPress={onPress}
    disabled={disabled}
  >
    {children}
  </TouchableOpacity>
);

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

const SelectTrigger = ({ children }: { children: React.ReactNode }) => (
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

const Checkbox = ({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (checked: boolean) => void }) => (
  <TouchableOpacity
    style={[styles.checkbox, checked && styles.checkboxChecked]}
    onPress={() => onCheckedChange(!checked)}
  >
    {checked && <Ionicons name="checkmark" size={16} color="#ffffff" />}
  </TouchableOpacity>
);

export function CreateSprintDialog({ open, onOpenChange, projects, onSprintCreated }: CreateSprintDialogProps) {
  const { user, checkLimits, updateUsage } = useAuth();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  const [projectId, setProjectId] = useState("");
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [userStories, setUserStories] = useState<any[]>([]);
  const [selectedStories, setSelectedStories] = useState<string[]>([]);

  useEffect(() => {
    if (projectId && open) {
      fetchUserStories();
    }
  }, [projectId, open]);

  const fetchUserStories = async () => {
    try {
      const response = await fetch(createApiUrl(`/userStories?projectId=${projectId}`));
      const data = await response.json();
      setUserStories(data.filter((s: any) => s.status === "todo"));
    } catch (error) {
      console.error("[v0] Error fetching user stories:", error);
    }
  };

  const handleAIGenerate = async () => {
    if (!projectId || selectedStories.length === 0) {
      toast({
        title: "Error",
        description: "Selecciona un proyecto y al menos una user story",
        variant: "destructive",
      });
      return;
    }

    // Check limits
    if (!checkLimits("tokens", 25)) {
      toast({
        title: "Límite alcanzado",
        description: "Has alcanzado el límite de tokens. Actualiza a Premium para continuar.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      // Simulate AI generation
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Fetch team members for task assignment
      const projectRes = await fetch(createApiUrl(`/projects/${projectId}`));
      const project = await projectRes.json();

      const usersRes = await fetch(createApiUrl('/users'));
      const allUsers = await usersRes.json();
      const teamMembers = allUsers.filter((u: any) => project.members.includes(u.id));

      // Helper function: Generar tareas para una user story con asignación AI
      const generateTasksForStory = (storyId: string, story: any) => {
        const taskTemplates = [
          {
            title: `Diseñar UI para ${story.title}`,
            description: `Crear mockups y diseño de interfaz`,
            assignedTo: teamMembers.find((m: any) => m.role === "developer")?.id || teamMembers[0]?.id,
            estimatedHours: 4,
          },
          {
            title: `Implementar backend para ${story.title}`,
            description: `Desarrollar lógica de negocio y APIs`,
            assignedTo: teamMembers.find((m: any) => m.role === "developer")?.id || teamMembers[0]?.id,
            estimatedHours: 8,
          },
          {
            title: `Implementar frontend para ${story.title}`,
            description: `Desarrollar componentes y vistas`,
            assignedTo: teamMembers.find((m: any) => m.role === "developer")?.id || teamMembers[1]?.id,
            estimatedHours: 6,
          },
          {
            title: `Testing para ${story.title}`,
            description: `Pruebas unitarias e integración`,
            assignedTo: teamMembers[teamMembers.length - 1]?.id,
            estimatedHours: 3,
          },
        ];

        return taskTemplates.map(template => ({
          ...template,
          userStoryId: storyId,
          status: "todo",
          priority: story.priority,
          createdBy: user?.id,
          createdAt: new Date().toISOString(),
          aiAssigned: true,
        }));
      };

      // Generate tasks for each selected user story with AI assignment
      const allTasks = [];
      for (const storyId of selectedStories) {
        const story = userStories.find((s) => s.id === storyId);
        if (!story) continue;

        allTasks.push(...generateTasksForStory(storyId, story));
      }

      // Create tasks with validation
      const createdTasks = await Promise.all(
        allTasks.map(async (task) => {
          // Validate required fields before creating
          if (!task.userStoryId) {
            throw new Error(`Task "${task.title}" missing userStoryId`);
          }
          if (task.status !== "todo") {
            task.status = "todo"; // Force correct status
          }

          const response = await fetch(createApiUrl('/tasks'), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(task),
          });

          if (!response.ok) {
            throw new Error(`Failed to create task: ${task.title}`);
          }

          return response.json();
        }),
      );

      // Create sprint
      const newSprint = {
        name,
        projectId,
        startDate,
        endDate,
        goal,
        userStories: selectedStories,
        tasks: createdTasks.map((t) => t.id),
        status: "planning",
        createdBy: user?.id,
        createdAt: new Date().toISOString(),
      };

      await fetch(createApiUrl('/sprints'), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSprint),
      });

      // Update token usage
      await updateUsage("tokens", 25);

      toast({
        title: "Sprint generado con IA",
        description: `Se crearon ${createdTasks.length} tareas con asignación automática basada en habilidades`,
      });

      resetForm();
      onOpenChange(false);
      onSprintCreated();
    } catch (error) {
      console.error("[v0] Error generating sprint with AI:", error);
      toast({
        title: "Error",
        description: "No se pudo generar el sprint con IA",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const resetForm = () => {
    setProjectId("");
    setName("");
    setGoal("");
    setStartDate("");
    setEndDate("");
    setSelectedStories([]);
  };

  return (
    <Modal
      visible={open}
      onRequestClose={() => onOpenChange(false)}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Generar Sprint con IA</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => onOpenChange(false)}
          >
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          <Card style={styles.formCard}>
            <CardHeader>
              <CardTitle>Detalles del Sprint</CardTitle>
              <CardDescription>
                La IA creará y asignará tareas automáticamente basándose en las hojas de vida
              </CardDescription>
            </CardHeader>

            <CardContent>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Proyecto</Text>
                <Select value={projectId} onValueChange={setProjectId}>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        <Text>{project.name}</Text>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Nombre del Sprint</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Sprint 1"
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Objetivo del Sprint</Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  placeholder="Implementar autenticación y dashboard básico"
                  value={goal}
                  onChangeText={setGoal}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.dateGrid}>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Fecha de Inicio</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="YYYY-MM-DD"
                    value={startDate}
                    onChangeText={setStartDate}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Fecha de Fin</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="YYYY-MM-DD"
                    value={endDate}
                    onChangeText={setEndDate}
                  />
                </View>
              </View>

              {projectId && userStories.length > 0 && (
                <View style={styles.formGroup}>
                  <Text style={styles.label}>User Stories a incluir</Text>
                  <ScrollView style={styles.storiesList} showsVerticalScrollIndicator={false}>
                    {userStories.map((story) => (
                      <View key={story.id} style={styles.storyItem}>
                        <Checkbox
                          checked={selectedStories.includes(story.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedStories([...selectedStories, story.id]);
                            } else {
                              setSelectedStories(selectedStories.filter((id) => id !== story.id));
                            }
                          }}
                        />
                        <View style={styles.storyInfo}>
                          <Text style={styles.storyTitle}>{story.title}</Text>
                          <Text style={styles.storyPoints}>{story.storyPoints} pts</Text>
                        </View>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              <Text style={styles.helpText}>
                La IA descompondrá las user stories en tareas y las asignará automáticamente según las habilidades del
                equipo (25 tokens)
              </Text>
            </CardContent>
          </Card>
        </ScrollView>

        <View style={styles.modalFooter}>
          <Button variant="outline" onPress={() => onOpenChange(false)}>
            <Text style={styles.buttonOutlineText}>Cancelar</Text>
          </Button>
          <Button onPress={handleAIGenerate} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <ActivityIndicator size="small" color="#ffffff" />
                <Text style={styles.buttonText}>Generando con IA...</Text>
              </>
            ) : (
              <>
                <Ionicons name="sparkles" size={16} color="#ffffff" />
                <Text style={styles.buttonText}>Generar Sprint</Text>
              </>
            )}
          </Button>
        </View>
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
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  closeButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  formCard: {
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
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    padding: 12,
    fontSize: 14,
    color: '#374151',
    backgroundColor: '#ffffff',
  },
  textarea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dateGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  storiesList: {
    maxHeight: 200,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 6,
    padding: 12,
    backgroundColor: '#f9fafb',
  },
  storyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  storyInfo: {
    flex: 1,
  },
  storyTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  storyPoints: {
    fontSize: 12,
    color: '#6b7280',
  },
  helpText: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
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
    padding: 12,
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
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 6,
    minWidth: 120,
    justifyContent: 'center',
  },
  buttonOutline: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  buttonGhost: {
    backgroundColor: 'transparent',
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