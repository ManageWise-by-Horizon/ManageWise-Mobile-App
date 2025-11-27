import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useToast } from '../../hooks/use-toast';
import { createApiUrl } from '../../../infrastructure/services/api-config';

// Custom Card component
const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <View style={styles.card}>
    {children}
  </View>
);

// Custom CardContent component
const CardContent = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.cardContent}>
    {children}
  </View>
);

// Custom Badge component
const Badge = ({ children, variant }: { children: React.ReactNode; variant?: string }) => (
  <View style={[styles.badge, variant === 'secondary' && styles.badgeSecondary, variant === 'outline' && styles.badgeOutline]}>
    <Text style={[styles.badgeText, variant === 'secondary' && styles.badgeTextSecondary, variant === 'outline' && styles.badgeTextOutline]}>
      {children}
    </Text>
  </View>
);

// Custom Tabs implementation
const TabsContext = React.createContext<{ activeTab: string; setActiveTab: (value: string) => void } | null>(null);

const Tabs = ({ defaultValue, children }: { defaultValue: string; children: React.ReactNode }) => {
  const [activeTab, setActiveTab] = useState(defaultValue);
  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <View>
        {children}
      </View>
    </TabsContext.Provider>
  );
};

const TabsList = ({ children }: { children: React.ReactNode }) => {
  const context = React.useContext(TabsContext);
  if (!context) return null;

  return (
    <View style={styles.tabsList}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child) ? React.cloneElement(child as React.ReactElement<any>, context) : child
      )}
    </View>
  );
};

const TabsTrigger = ({ value, children }: { value: string; children: React.ReactNode }) => {
  const context = React.useContext(TabsContext);
  if (!context) return null;

  const { activeTab, setActiveTab } = context;

  return (
    <TouchableOpacity
      style={[styles.tabTrigger, activeTab === value && styles.tabTriggerActive]}
      onPress={() => setActiveTab(value)}
    >
      {children}
    </TouchableOpacity>
  );
};

const TabsContent = ({ value, children }: { value: string; children: React.ReactNode }) => {
  const context = React.useContext(TabsContext);
  if (!context || context.activeTab !== value) return null;

  return <View style={styles.tabContent}>{children}</View>;
};

// Custom Dropdown Menu implementation
const DropdownContext = React.createContext<{ isOpen: boolean; setIsOpen: (open: boolean) => void } | null>(null);

const DropdownMenu = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <DropdownContext.Provider value={{ isOpen, setIsOpen }}>
      <View>
        {children}
      </View>
    </DropdownContext.Provider>
  );
};

const DropdownMenuTrigger = ({ children, asChild, disabled }: { children: React.ReactNode; asChild?: boolean; disabled?: boolean }) => {
  const context = React.useContext(DropdownContext);
  if (!context) return children;

  const { isOpen, setIsOpen } = context;

  return React.isValidElement(children) ? React.cloneElement(children as React.ReactElement<any>, {
    onPress: disabled ? undefined : () => setIsOpen(!isOpen)
  }) : children;
};

const DropdownMenuContent = ({ children, align }: { children: React.ReactNode; align?: string }) => {
  const context = React.useContext(DropdownContext);
  if (!context || !context.isOpen) return null;

  const { setIsOpen } = context;

  return (
    <View style={[styles.dropdownContent, align === 'start' && styles.dropdownContentStart]}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child) ? React.cloneElement(child as React.ReactElement<any>, { setIsOpen }) : child
      )}
    </View>
  );
};

const DropdownMenuItem = ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => {
  const context = React.useContext(DropdownContext);
  if (!context) return null;

  const { setIsOpen } = context;

  return (
    <TouchableOpacity
      style={styles.dropdownItem}
      onPress={() => {
        onClick?.();
        setIsOpen(false);
      }}
    >
      {children}
    </TouchableOpacity>
  );
};

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProjectCreated: () => void;
}

interface AttachedFile {
  name: string;
  size: number;
  type: string;
  uri: string;
}

export function CreateProjectDialog({ open, onOpenChange, onProjectCreated }: CreateProjectDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Manual form
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  // AI Structured form
  const [objective, setObjective] = useState("");
  const [role, setRole] = useState("");
  const [context, setContext] = useState("");
  const [constraints, setConstraints] = useState("");
  const [aiStartDate, setAiStartDate] = useState<Date>();
  const [aiEndDate, setAiEndDate] = useState<Date>();
  const [showAiStartDatePicker, setShowAiStartDatePicker] = useState(false);
  const [showAiEndDatePicker, setShowAiEndDatePicker] = useState(false);

  // File attachment state
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);

  // AI Generation state
  const [generationLog, setGenerationLog] = useState<string[]>([]);
  const [generatedProject, setGeneratedProject] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Helper function: Crear permisos de administrador para el creador del proyecto
  const createProjectOwnerPermissions = async (projectId: string) => {
    const user = { id: 'current-user-id' }; // TODO: Get from auth context
    return fetch(createApiUrl('/projectPermissions'), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId,
        userId: user.id,
        role: 'product_owner',
        read: true,
        write: true,
        manage_project: true,
        manage_members: true,
        manage_permissions: true,
      }),
    });
  };

  // Helper function: Generar tareas para una user story
  const generateTasksForUserStory = (userStoryId: string, backlogItem: any) => {
    const taskTemplates = [
      {
        prefix: "Diseñar UI para",
        description: "Crear mockups y diseño de interfaz para:",
        hoursMultiplier: 0.5,
      },
      {
        prefix: "Implementar backend para",
        description: "Desarrollar lógica de negocio y APIs para:",
        hoursMultiplier: 0.8,
      },
      {
        prefix: "Implementar frontend para",
        description: "Desarrollar componentes y vistas para:",
        hoursMultiplier: 0.6,
      },
      {
        prefix: "Testing para",
        description: "Pruebas unitarias e integración para:",
        hoursMultiplier: 0.4,
      },
    ];

    return taskTemplates.map(template => ({
      title: `${template.prefix} ${backlogItem.title}`,
      description: `${template.description} ${backlogItem.description}`,
      userStoryId,
      assignedTo: null,
      status: "todo",
      priority: backlogItem.priority,
      estimatedHours: Math.max(2, Math.floor(backlogItem.storyPoints * template.hoursMultiplier)),
      createdBy: 'current-user-id', // TODO: Get from auth context
      createdAt: new Date().toISOString(),
      aiGenerated: true,
    }));
  };

  const handleManualSubmit = async () => {
    // Validación de fechas
    if (startDate && endDate && startDate >= endDate) {
      toast({
        title: "Error de validación",
        description: "La fecha de finalización debe ser posterior a la fecha de inicio",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const user = { id: 'current-user-id' }; // TODO: Get from auth context
      const newProject = {
        name,
        description,
        objectives: [],
        timeline: {
          start: startDate?.toISOString(),
          end: endDate?.toISOString(),
        },
        members: [user.id],
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        status: "active",
      };

      const projectResponse = await fetch(createApiUrl('/projects'), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProject),
      });

      if (!projectResponse.ok) {
        throw new Error(`Error al crear el proyecto: ${projectResponse.statusText}`);
      }

      const createdProject = await projectResponse.json();

      // Validar que el proyecto tenga un ID válido
      if (!createdProject || !createdProject.id) {
        throw new Error("El proyecto se creó pero no se recibió un ID válido");
      }

      // Crear permisos de administrador para el creador del proyecto
      await createProjectOwnerPermissions(createdProject.id);

      toast({
        title: "Proyecto creado",
        description: "El proyecto ha sido creado exitosamente",
      });

      resetForm();
      onOpenChange(false);
      onProjectCreated();
    } catch (error) {
      console.error("[v0] Error creating project:", error);
      toast({
        title: "Error",
        description: "No se pudo crear el proyecto",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // File handling functions
  const handleFileSelect = async (type: 'image' | 'document') => {
    try {
      let result;

      if (type === 'image') {
        const imageResult = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: false,
          quality: 1,
        });
        if (imageResult.canceled) return;
        result = imageResult.assets[0];
      } else {
        const docResult = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
          copyToCacheDirectory: true,
        });
        if (docResult.canceled) return;
        result = docResult.assets ? docResult.assets[0] : docResult;
      }

      if (!result) return;

      // Type assertion to handle different asset types
      const asset = result as any;

      // Check file size (20MB limit) - different property names
      const fileSize = asset.fileSize || asset.size || 0;
      if (fileSize > 20 * 1024 * 1024) {
        toast({
          title: "Archivo muy grande",
          description: "El archivo no debe superar los 20MB",
          variant: "destructive",
        });
        return;
      }

      // Check if already exists
      const fileName = asset.fileName || asset.name || 'Unknown file';
      const isDuplicate = attachedFiles.some(
        f => f.name === fileName && f.size === fileSize
      );
      if (isDuplicate) {
        toast({
          title: "Archivo duplicado",
          description: "Este archivo ya está adjuntado",
          variant: "destructive",
        });
        return;
      }

      // Check limit (10 files for project creation)
      if (attachedFiles.length >= 10) {
        toast({
          title: "Límite alcanzado",
          description: "Puedes adjuntar máximo 10 archivos",
          variant: "destructive",
        });
        return;
      }

      // Add to files array
      const attachedFile: AttachedFile = {
        name: fileName,
        size: fileSize,
        type: asset.mimeType || asset.type || 'application/octet-stream',
        uri: asset.uri,
      };

      setAttachedFiles(prev => [...prev, attachedFile]);

      toast({
        title: "Archivo adjuntado",
        description: `${attachedFile.name} se ha adjuntado correctamente`,
      });
    } catch (error) {
      console.error('Error selecting file:', error);
      toast({
        title: "Error",
        description: "No se pudo seleccionar el archivo",
        variant: "destructive",
      });
    }
  };

  const handleRemoveFile = (fileToRemove: AttachedFile) => {
    setAttachedFiles(prev => prev.filter(f => f !== fileToRemove));
  };

  const clearAllFiles = () => {
    setAttachedFiles([]);
  };

  const handleAIGenerate = async () => {
    // Validate form
    if (!objective || !role || !context || !constraints) {
      toast({
        title: "Campos incompletos",
        description: "Por favor completa todos los campos del formulario estructurado.",
        variant: "destructive",
      });
      return;
    }

    // Validar fechas
    if (!aiStartDate || !aiEndDate) {
      toast({
        title: "Fechas requeridas",
        description: "Por favor selecciona las fechas de inicio y finalización del proyecto.",
        variant: "destructive",
      });
      return;
    }

    if (aiStartDate >= aiEndDate) {
      toast({
        title: "Error de validación",
        description: "La fecha de finalización debe ser posterior a la fecha de inicio",
        variant: "destructive",
      });
      return;
    }

    // Check limits - include file count in token calculation
    const tokensNeeded = 50 + (attachedFiles.length * 10);
    // TODO: Implement checkLimits and updateUsage
    // if (!checkLimits("tokens", tokensNeeded)) {
    //   toast({
    //     title: "Límite alcanzado",
    //     description: "Has alcanzado el límite de tokens. Actualiza a Premium para continuar.",
    //     variant: "destructive",
    //   });
    //   return;
    // }

    setIsGenerating(true);
    setGenerationLog([]);
    setShowPreview(true);

    try {
      // Step 1: Starting
      setGenerationLog(['🚀 Iniciando generación del proyecto...']);
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Step 2: Analyzing
      setGenerationLog((prev) => [...prev, '🔍 Analizando requerimientos...']);
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Agregar las fechas a las restricciones para que la IA las tome en cuenta
      const dateConstraint = `IMPORTANTE: El proyecto debe iniciar el ${aiStartDate.toLocaleDateString('es-ES')} y finalizar el ${aiEndDate.toLocaleDateString('es-ES')}. Todos los sprints, tareas y entregas deben ajustarse a este rango de fechas.`;
      const enhancedConstraints = `${constraints}\n\n${dateConstraint}`;

      const structuredPrompt = {
        objective,
        role,
        context,
        constraints: enhancedConstraints,
      };

      // Step 3: Creating structure
      setGenerationLog((prev) => [...prev, '🏗️ Creando estructura del proyecto...']);
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Step 4: Generating objectives
      setGenerationLog((prev) => [...prev, '🎯 Generando objetivos SMART...']);

      // TODO: Implement generateProjectWithGemini for React Native
      // For now, simulate the generation
      const result = {
        projectName: `Proyecto: ${objective.substring(0, 50)}...`,
        description: `Proyecto generado automáticamente basado en: ${objective}`,
        objectives: [
          'Desarrollar funcionalidades core del sistema',
          'Implementar interfaz de usuario intuitiva',
          'Garantizar calidad y testing exhaustivo',
          'Desplegar y mantener el sistema en producción'
        ],
        productBacklog: [
          {
            title: 'Configurar estructura base del proyecto',
            description: 'Establecer la arquitectura y dependencias iniciales',
            priority: 'high',
            storyPoints: 8,
            acceptanceCriteria: ['Arquitectura definida', 'Dependencias instaladas', 'Repositorio inicializado']
          },
          {
            title: 'Implementar sistema de autenticación',
            description: 'Desarrollar login, registro y gestión de sesiones',
            priority: 'high',
            storyPoints: 13,
            acceptanceCriteria: ['Login funcional', 'Registro de usuarios', 'Recuperación de contraseña']
          },
          {
            title: 'Crear dashboard principal',
            description: 'Desarrollar la interfaz principal del sistema',
            priority: 'medium',
            storyPoints: 8,
            acceptanceCriteria: ['Layout responsive', 'Navegación funcional', 'Componentes básicos']
          }
        ]
      };

      // Step 5: Creating timeline
      setGenerationLog((prev) => [...prev, '📅 Creando timeline del proyecto...']);
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Step 6: Generating backlog
      setGenerationLog((prev) => [...prev, '📋 Generando product backlog...']);
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Step 7: Applying US
      setGenerationLog((prev) => [...prev, '📝 Aplicando user stories...']);
      await new Promise((resolve) => setTimeout(resolve, 400));

      // Step 8: Creating sprints
      setGenerationLog((prev) => [...prev, '🔄 Creando sprints...']);
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Step 9: Assigning roles
      setGenerationLog((prev) => [...prev, '👥 Asignando roles...']);
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Step 10: Creating project
      setGenerationLog((prev) => [...prev, '💾 Creando proyecto...']);

      // Usar las fechas proporcionadas por el usuario en lugar de las generadas por la IA
      const userTimeline = {
        start: aiStartDate?.toISOString(),
        end: aiEndDate?.toISOString(),
      };

      // Save project to backend
      const user = { id: 'current-user-id' }; // TODO: Get from auth context
      const projectData = {
        name: result.projectName,
        description: result.description,
        objectives: result.objectives,
        timeline: userTimeline, // Usar las fechas del usuario
        members: [user.id],
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        status: "active",
        aiGenerated: true,
        structuredPrompt,
      };

      const projectResponse = await fetch(createApiUrl('/projects'), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(projectData),
      });

      if (!projectResponse.ok) {
        throw new Error(`Error al crear el proyecto: ${projectResponse.statusText}`);
      }

      const createdProject = await projectResponse.json();

      // Validar que el proyecto tenga un ID válido
      if (!createdProject || !createdProject.id) {
        throw new Error("El proyecto se creó pero no se recibió un ID válido");
      }

      // Crear permisos de administrador para el creador del proyecto
      await createProjectOwnerPermissions(createdProject.id);

      // Step 11: Saving backlog
      setGenerationLog((prev) => [...prev, '💾 Guardando backlog...']);
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Save product backlog items as individual user stories and collect IDs
      const userStoryIds: string[] = [];
      const allCreatedTasks: any[] = [];

      if (result.productBacklog && result.productBacklog.length > 0) {
        for (const backlogItem of result.productBacklog) {
          // Save as individual user story - let backend generate ID
          const userStoryResponse = await fetch(createApiUrl('/userStories'), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: backlogItem.title,
              description: backlogItem.description,
              priority: backlogItem.priority,
              storyPoints: backlogItem.storyPoints,
              acceptanceCriteria: backlogItem.acceptanceCriteria || [],
              projectId: createdProject.id,
              createdBy: user.id,
              createdAt: new Date().toISOString(),
              status: "todo",
              aiGenerated: true,
            }),
          });

          const createdUserStory = await userStoryResponse.json();
          userStoryIds.push(createdUserStory.id);
        }

        // Step 12: Creating tasks for each user story
        setGenerationLog((prev) => [...prev, '📝 Creando tareas...']);
        await new Promise((resolve) => setTimeout(resolve, 300));

        // Generate tasks for each user story
        for (let i = 0; i < result.productBacklog.length; i++) {
          const backlogItem = result.productBacklog[i];
          const userStoryId = userStoryIds[i];

          // Generate tasks usando helper function
          const tasksForStory = generateTasksForUserStory(userStoryId, backlogItem);

          // Create tasks for this user story
          for (const task of tasksForStory) {
            try {
              const taskResponse = await fetch(createApiUrl('/tasks'), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(task),
              });

              if (taskResponse.ok) {
                const createdTask = await taskResponse.json();
                allCreatedTasks.push(createdTask);
              }
            } catch (error) {
              console.error(`Error creating task: ${task.title}`, error);
            }
          }
        }

        // Create a backlog container with references to all user stories
        await fetch(createApiUrl('/backlogs'), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectId: createdProject.id,
            type: "product",
            items: userStoryIds,
            createdBy: user.id,
            createdAt: new Date().toISOString(),
            status: "active",
          }),
        });
      }

      // Step 13: Finalizing
      setGenerationLog((prev) => [...prev, '✅ Finalizando...']);
      await new Promise((resolve) => setTimeout(resolve, 300));

      setGeneratedProject(result);
      setGenerationLog((prev) => [...prev, '🎉 ¡Proyecto generado exitosamente!']);

      // TODO: Update token usage
      // await updateUsage("tokens", tokensNeeded);

      toast({
        title: "Proyecto generado con IA",
        description: `${result.projectName} creado con ${result.productBacklog?.length || 0} user stories y ${allCreatedTasks.length} tareas`,
      });

      setTimeout(() => {
        resetForm();
        onOpenChange(false);
        onProjectCreated();
      }, 2000);
    } catch (error) {
      console.error("❌ Error generating project with Gemini:", error);

      // Get error message
      let errorMessage = "Error desconocido";
      let errorTitle = "Error al generar proyecto";

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }

      setGenerationLog((prev) => [
        ...prev,
        '❌ Error en la generación',
        `⚠️ ${errorMessage}`,
      ]);

      toast({
        title: errorTitle,
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setStartDate(undefined);
    setEndDate(undefined);
    setObjective("");
    setRole("");
    setContext("");
    setConstraints("");
    setAiStartDate(undefined);
    setAiEndDate(undefined);
    clearAllFiles();
    setGenerationLog([]);
    setGeneratedProject(null);
    setShowPreview(false);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Modal visible={open} animationType="slide" onRequestClose={() => onOpenChange(false)}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Ionicons name="add-circle-outline" size={24} color="#3b82f6" />
            <Text style={styles.title}>Crear Nuevo Proyecto</Text>
          </View>
          <TouchableOpacity onPress={() => onOpenChange(false)} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        <Text style={styles.description}>
          Crea un proyecto manualmente o genera uno con IA
        </Text>

        <Tabs defaultValue="manual">
          <TabsList>
            <TabsTrigger value="manual">
              <Text style={styles.tabText}>Manual</Text>
            </TabsTrigger>
            <TabsTrigger value="ai">
              <Ionicons name="sparkles" size={16} color="#3b82f6" />
              <Text style={styles.tabText}>Con IA</Text>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="manual">
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Nombre del Proyecto *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="E-commerce Platform"
                    value={name}
                    onChangeText={setName}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Descripción *</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Describe el proyecto..."
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>

                <View style={styles.dateGrid}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Fecha de Inicio</Text>
                    <TouchableOpacity
                      style={styles.dateButton}
                      onPress={() => setShowStartDatePicker(true)}
                    >
                      <Ionicons name="calendar-outline" size={16} color="#6b7280" />
                      <Text style={[styles.dateButtonText, !startDate && styles.placeholderText]}>
                        {startDate ? formatDate(startDate) : "Selecciona una fecha"}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Fecha de Fin</Text>
                    <TouchableOpacity
                      style={styles.dateButton}
                      onPress={() => setShowEndDatePicker(true)}
                    >
                      <Ionicons name="calendar-outline" size={16} color="#6b7280" />
                      <Text style={[styles.dateButtonText, !endDate && styles.placeholderText]}>
                        {endDate ? formatDate(endDate) : "Selecciona una fecha"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </ScrollView>

            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => onOpenChange(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.primaryButton, (isLoading || !name.trim() || !description.trim()) && styles.disabledButton]}
                onPress={handleManualSubmit}
                disabled={isLoading || !name.trim() || !description.trim()}
              >
                {isLoading ? (
                  <View style={styles.buttonContent}>
                    <Ionicons name="reload-outline" size={16} color="#9ca3af" />
                    <Text style={styles.disabledButtonText}>Creando...</Text>
                  </View>
                ) : (
                  <View style={styles.buttonContent}>
                    <Ionicons name="add-circle-outline" size={16} color="#ffffff" />
                    <Text style={styles.primaryButtonText}>Crear Proyecto</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </TabsContent>

          <TabsContent value="ai">
            {!showPreview ? (
              <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                <View style={styles.form}>
                  <View style={styles.aiHeader}>
                    <Ionicons name="sparkles" size={16} color="#3b82f6" />
                    <Text style={styles.aiHeaderTitle}>Formulario Estructurado para IA</Text>
                    <Text style={styles.aiHeaderDescription}>
                      Completa los campos para que Gemini AI genere un proyecto optimizado
                    </Text>
                  </View>

                  <View style={styles.gridContainer}>
                    <View style={styles.gridColumn}>
                      <View style={styles.inputGroup}>
                        <Text style={styles.label}>Objetivo *</Text>
                        <TextInput
                          style={[styles.input, styles.textAreaSmall]}
                          placeholder="Ejemplo: Desarrollar una plataforma de e-commerce que permita a pequeños comerciantes vender sus productos en línea"
                          value={objective}
                          onChangeText={setObjective}
                          multiline
                          numberOfLines={2}
                          textAlignVertical="top"
                        />
                        <Text style={styles.helperText}>¿Qué quieres lograr con este proyecto?</Text>
                      </View>

                      <View style={styles.inputGroup}>
                        <Text style={styles.label}>Contexto *</Text>
                        <TextInput
                          style={[styles.input, styles.textAreaMedium]}
                          placeholder="Ejemplo: El proyecto se desarrollará con un equipo de 5 personas (2 developers, 1 designer, 1 QA, 1 PO). Tecnologías: React, Node.js, PostgreSQL. Duración estimada: 3 meses"
                          value={context}
                          onChangeText={setContext}
                          multiline
                          numberOfLines={3}
                          textAlignVertical="top"
                        />
                        <Text style={styles.helperText}>
                          Proporciona contexto sobre el equipo, tecnologías y duración
                        </Text>
                      </View>
                    </View>

                    <View style={styles.gridColumn}>
                      <View style={styles.inputGroup}>
                        <Text style={styles.label}>Rol del Usuario *</Text>
                        <TextInput
                          style={styles.input}
                          placeholder="Ejemplo: Scrum Master, Product Owner, Tech Lead"
                          value={role}
                          onChangeText={setRole}
                        />
                        <Text style={styles.helperText}>¿Cuál es tu rol en el proyecto?</Text>
                      </View>

                      <View style={styles.inputGroup}>
                        <Text style={styles.label}>Restricciones y Límites *</Text>
                        <TextInput
                          style={[styles.input, styles.textAreaLarge]}
                          placeholder="Ejemplo: Presupuesto limitado ($50k), debe lanzarse antes del Q4, cumplir con GDPR, soportar 1000 usuarios concurrentes"
                          value={constraints}
                          onChangeText={setConstraints}
                          multiline
                          numberOfLines={4}
                          textAlignVertical="top"
                        />
                        <Text style={styles.helperText}>¿Qué limitaciones o restricciones existen?</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.fileSection}>
                    <Text style={styles.label}>Adjuntar Archivos (opcional)</Text>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild disabled={attachedFiles.length >= 10}>
                        <TouchableOpacity
                          style={[styles.fileButton, attachedFiles.length >= 10 && styles.disabledButton]}
                          disabled={attachedFiles.length >= 10}
                        >
                          <Ionicons name="attach-outline" size={16} color={attachedFiles.length >= 10 ? "#9ca3af" : "#374151"} />
                          <Text style={[styles.fileButtonText, attachedFiles.length >= 10 && styles.disabledButtonText]}>
                            {attachedFiles.length > 0 ? `${attachedFiles.length} archivo(s)` : "Adjuntar archivos"}
                          </Text>
                          {attachedFiles.length > 0 && (
                            <Badge variant="secondary">{attachedFiles.length}</Badge>
                          )}
                        </TouchableOpacity>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuItem onClick={() => handleFileSelect('image')}>
                          <Ionicons name="image-outline" size={16} color="#374151" />
                          <Text style={styles.dropdownItemText}>Adjuntar imagen</Text>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleFileSelect('document')}>
                          <Ionicons name="document-outline" size={16} color="#374151" />
                          <Text style={styles.dropdownItemText}>Adjuntar documento</Text>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    {attachedFiles.length > 0 && (
                      <View style={styles.fileList}>
                        <View style={styles.fileListHeader}>
                          <Text style={styles.fileCount}>{attachedFiles.length} archivo(s)</Text>
                          <TouchableOpacity onPress={clearAllFiles}>
                            <Text style={styles.clearAllText}>Limpiar</Text>
                          </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.fileScrollView} showsVerticalScrollIndicator={false}>
                          {attachedFiles.map((file, index) => (
                            <View key={`${file.name}-${index}`} style={styles.fileItem}>
                              <TouchableOpacity
                                style={styles.removeFileButton}
                                onPress={() => handleRemoveFile(file)}
                              >
                                <Ionicons name="close" size={14} color="#6b7280" />
                              </TouchableOpacity>
                              <View style={styles.fileInfo}>
                                {file.type.startsWith('image/') ? (
                                  <Ionicons name="image-outline" size={14} color="#6b7280" />
                                ) : (
                                  <Ionicons name="document-outline" size={14} color="#6b7280" />
                                )}
                                <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
                                <Badge variant="outline">
                                  {(file.size / 1024 / 1024).toFixed(1)}MB
                                </Badge>
                              </View>
                            </View>
                          ))}
                        </ScrollView>
                      </View>
                    )}
                    <Text style={styles.fileHelperText}>
                      📷 📄 Gemini AI puede extraer texto de imágenes y documentos. Max 10 archivos, 20MB c/u.
                    </Text>
                  </View>

                  <View style={styles.dateGrid}>
                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Fecha de Inicio *</Text>
                      <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => setShowAiStartDatePicker(true)}
                      >
                        <Ionicons name="calendar-outline" size={16} color="#6b7280" />
                        <Text style={[styles.dateButtonText, !aiStartDate && styles.placeholderText]}>
                          {aiStartDate ? formatDate(aiStartDate) : "Selecciona fecha"}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Fecha de Finalización *</Text>
                      <TouchableOpacity
                        style={styles.dateButton}
                        onPress={() => setShowAiEndDatePicker(true)}
                      >
                        <Ionicons name="calendar-outline" size={16} color="#6b7280" />
                        <Text style={[styles.dateButtonText, !aiEndDate && styles.placeholderText]}>
                          {aiEndDate ? formatDate(aiEndDate) : "Selecciona fecha"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.tokenWarning}>
                    <Ionicons name="warning-outline" size={16} color="#d97706" />
                    <Text style={styles.tokenWarningText}>
                      💡 Esta generación consumirá <Text style={styles.tokenHighlight}>{50 + (attachedFiles.length * 10)} tokens</Text>.
                      Gemini AI creará objetivos SMART, timeline, backlog y estructura completa{attachedFiles.length > 0 ? ` usando ${attachedFiles.length} archivo(s)` : ""}.
                    </Text>
                  </View>
                </View>
              </ScrollView>
            ) : (
              <View style={styles.previewContainer}>
                <Card>
                  <CardContent>
                    <View style={styles.previewHeader}>
                      <Ionicons name="hardware-chip-outline" size={20} color="#3b82f6" />
                      <Text style={styles.previewTitle}>Generación en Tiempo Real</Text>
                    </View>
                    <ScrollView style={styles.logScrollView} showsVerticalScrollIndicator={false}>
                      <View style={styles.logContainer}>
                        {generationLog.map((log, index) => (
                          <Text
                            key={index}
                            style={styles.logEntry}
                          >
                            {log}
                          </Text>
                        ))}
                        {isGenerating && (
                          <View style={styles.generatingIndicator}>
                            <Ionicons name="reload-outline" size={16} color="#6b7280" />
                            <Text style={styles.generatingText}>Procesando AI...</Text>
                          </View>
                        )}
                      </View>
                    </ScrollView>
                  </CardContent>
                </Card>

                {!isGenerating && generatedProject && (
                  <View style={styles.successIndicator}>
                    <Ionicons name="checkmark-circle-outline" size={20} color="#10b981" />
                    <Text style={styles.successText}>Proyecto generado exitosamente</Text>
                  </View>
                )}
              </View>
            )}

            {!showPreview && (
              <View style={styles.footer}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => onOpenChange(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.primaryButton, (isGenerating || !objective.trim() || !role.trim() || !context.trim() || !constraints.trim() || !aiStartDate || !aiEndDate) && styles.disabledButton]}
                  onPress={handleAIGenerate}
                  disabled={isGenerating || !objective.trim() || !role.trim() || !context.trim() || !constraints.trim() || !aiStartDate || !aiEndDate}
                >
                  {isGenerating ? (
                    <View style={styles.buttonContent}>
                      <Ionicons name="reload-outline" size={16} color="#9ca3af" />
                      <Text style={styles.disabledButtonText}>Generando...</Text>
                    </View>
                  ) : (
                    <View style={styles.buttonContent}>
                      <Ionicons name="sparkles" size={16} color="#ffffff" />
                      <Text style={styles.primaryButtonText}>Generar con IA</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {showPreview && (
              <View style={styles.footer}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => {
                    setShowPreview(false);
                    setGenerationLog([]);
                  }}
                  disabled={isGenerating}
                >
                  <Text style={styles.cancelButtonText}>Volver</Text>
                </TouchableOpacity>
              </View>
            )}
          </TabsContent>
        </Tabs>

        {/* Date Pickers */}
        {showStartDatePicker && (
          <DateTimePicker
            value={startDate || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setShowStartDatePicker(false);
              if (selectedDate) {
                setStartDate(selectedDate);
              }
            }}
          />
        )}

        {showEndDatePicker && (
          <DateTimePicker
            value={endDate || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setShowEndDatePicker(false);
              if (selectedDate) {
                setEndDate(selectedDate);
              }
            }}
          />
        )}

        {showAiStartDatePicker && (
          <DateTimePicker
            value={aiStartDate || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setShowAiStartDatePicker(false);
              if (selectedDate) {
                setAiStartDate(selectedDate);
              }
            }}
          />
        )}

        {showAiEndDatePicker && (
          <DateTimePicker
            value={aiEndDate || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setShowAiEndDatePicker(false);
              if (selectedDate) {
                setAiEndDate(selectedDate);
              }
            }}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
    color: '#111827',
  },
  closeButton: {
    padding: 4,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  tabsList: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
  },
  tabTrigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  tabTriggerActive: {
    backgroundColor: '#3b82f6',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  tabContent: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  form: {
    paddingBottom: 20,
  },
  inputGroup: {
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
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  textAreaSmall: {
    height: 60,
    textAlignVertical: 'top',
  },
  textAreaMedium: {
    height: 80,
    textAlignVertical: 'top',
  },
  textAreaLarge: {
    height: 100,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  dateGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#ffffff',
  },
  dateButtonText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
    flex: 1,
  },
  placeholderText: {
    color: '#9ca3af',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '500',
  },
  primaryButton: {
    backgroundColor: '#3b82f6',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
  },
  disabledButtonText: {
    color: '#9ca3af',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  aiHeader: {
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  aiHeaderTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  aiHeaderDescription: {
    fontSize: 12,
    color: '#6b7280',
  },
  gridContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  gridColumn: {
    flex: 1,
  },
  fileSection: {
    marginBottom: 16,
  },
  fileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#ffffff',
  },
  fileButtonText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
    flex: 1,
  },
  dropdownContent: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    marginTop: 4,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownContentStart: {
    left: 0,
    right: undefined,
    width: 200,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
  },
  fileList: {
    marginTop: 8,
  },
  fileListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fileCount: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  clearAllText: {
    fontSize: 12,
    color: '#3b82f6',
  },
  fileScrollView: {
    maxHeight: 120,
  },
  fileItem: {
    position: 'relative',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 6,
    padding: 8,
    marginBottom: 4,
    backgroundColor: '#f9fafb',
  },
  removeFileButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    padding: 2,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 20,
  },
  fileName: {
    fontSize: 12,
    color: '#374151',
    marginLeft: 6,
    marginRight: 8,
    flex: 1,
  },
  fileHelperText: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
  },
  tokenWarning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#f59e0b',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  tokenWarningText: {
    fontSize: 12,
    color: '#92400e',
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  tokenHighlight: {
    fontWeight: 'bold',
  },
  previewContainer: {
    flex: 1,
    padding: 20,
  },
  card: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  cardContent: {
    padding: 16,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
  },
  logScrollView: {
    maxHeight: 300,
  },
  logContainer: {
    gap: 8,
  },
  logEntry: {
    fontSize: 14,
    color: '#374151',
    padding: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 6,
  },
  generatingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 6,
  },
  generatingText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 8,
  },
  successIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#ecfdf5',
    borderRadius: 8,
    marginTop: 16,
  },
  successText: {
    fontSize: 14,
    color: '#10b981',
    marginLeft: 8,
  },
  badge: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
  },
  badgeSecondary: {
    backgroundColor: '#f3f4f6',
  },
  badgeOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  badgeText: {
    fontSize: 10,
    color: '#374151',
    fontWeight: '500',
  },
  badgeTextSecondary: {
    color: '#6b7280',
  },
  badgeTextOutline: {
    color: '#6b7280',
  },
});