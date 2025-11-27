import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useToast } from '../../hooks/use-toast';
import { useAuth } from '../../providers/AuthProvider';
import { geminiService, ChatMessage, ProjectContext } from '../../../infrastructure/services/gemini.service';
import { createApiUrl } from '../../../infrastructure/services/api-config';

interface ProjectChatProps {
  projectId: string;
  projectContext: ProjectContext;
  initialPrompt?: {
    objective: string;
    role: string;
    context: string;
    constraints: string;
  };
  onDataUpdate?: () => void;
  visible: boolean;
  onClose: () => void;
}

// Custom components
const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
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

const Avatar = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.avatar, style]}>
    {children}
  </View>
);

const AvatarFallback = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.avatarFallback, style]}>
    <Text style={styles.avatarFallbackText}>{children}</Text>
  </View>
);

const Button = ({ children, onPress, disabled, variant, style }: {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  variant?: string;
  style?: any;
}) => (
  <TouchableOpacity
    style={[
      styles.button,
      variant === 'outline' && styles.buttonOutline,
      variant === 'ghost' && styles.buttonGhost,
      disabled && styles.buttonDisabled,
      style
    ]}
    onPress={onPress}
    disabled={disabled}
  >
    {children}
  </TouchableOpacity>
);

const DropdownMenu = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.dropdownMenu}>
    {children}
  </View>
);

const DropdownMenuTrigger = ({ children, asChild, onPress }: {
  children: React.ReactNode;
  asChild?: boolean;
  onPress?: () => void;
}) => (
  <TouchableOpacity onPress={onPress}>
    {children}
  </TouchableOpacity>
);

const DropdownMenuContent = ({ children, align }: {
  children: React.ReactNode;
  align?: string;
}) => (
  <View style={[styles.dropdownContent, align === 'start' && styles.dropdownContentStart]}>
    {children}
  </View>
);

const DropdownMenuItem = ({ children, onPress }: {
  children: React.ReactNode;
  onPress?: () => void;
}) => (
  <TouchableOpacity style={styles.dropdownItem} onPress={onPress}>
    <Text style={styles.dropdownItemText}>{children}</Text>
  </TouchableOpacity>
);

interface AttachedFile {
  file: any;
  preview?: string;
  type: 'image' | 'document';
}

export function ProjectChat({
  projectId,
  projectContext,
  initialPrompt,
  onDataUpdate,
  visible,
  onClose
}: ProjectChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const { user, checkLimits, updateUsage } = useAuth();
  const { toast } = useToast();

  // Load chat history from AsyncStorage
  useEffect(() => {
    const loadChatHistory = async () => {
      try {
        const savedChat = await AsyncStorage.getItem(`chat-${projectId}`);
        if (savedChat) {
          const parsed = JSON.parse(savedChat);
          setMessages(parsed);
        } else if (initialPrompt) {
          // If no saved chat and there's an initial prompt, create first message
          const initialUserMessage: ChatMessage = {
            id: `msg-initial-user`,
            role: 'user',
            content: `He creado un proyecto con los siguientes parámetros:

📋 **Objetivo:** ${initialPrompt.objective}
👤 **Mi Rol:** ${initialPrompt.role}
🎯 **Contexto:** ${initialPrompt.context}
⚠️ **Restricciones:** ${initialPrompt.constraints}

El sistema generó el proyecto "${projectContext.projectName}". ¿Qué te parece el resultado y qué recomendaciones tienes?`,
            timestamp: new Date().toISOString(),
          };
          setMessages([initialUserMessage]);
        }
      } catch (error) {
        console.error('Error loading chat history:', error);
      }
    };

    if (visible) {
      loadChatHistory();
    }
  }, [projectId, initialPrompt, projectContext.projectName, visible]);

  // Save chat history to AsyncStorage
  useEffect(() => {
    const saveChatHistory = async () => {
      if (messages.length > 0) {
        try {
          await AsyncStorage.setItem(`chat-${projectId}`, JSON.stringify(messages));
        } catch (error) {
          console.error('Error saving chat history:', error);
        }
      }
    };

    saveChatHistory();
  }, [messages, projectId]);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current && messages.length > 0) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, streamingMessage]);

  /**
   * Handle file attachment (images and documents)
   */
  const handleFileSelect = async (fileType: 'image' | 'document') => {
    try {
      let result;

      if (fileType === 'image') {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: false,
          quality: 0.8,
        });

        if (result.canceled) return;

        const asset = result.assets[0];

        // Validate file size (max 10MB)
        if (asset.fileSize && asset.fileSize > 10 * 1024 * 1024) {
          toast({
            title: 'Archivo muy grande',
            description: 'El tamaño máximo permitido es 10MB por imagen',
            variant: 'destructive',
          });
          return;
        }

        // Create file object for API
        const file = {
          uri: asset.uri,
          name: asset.fileName || `image-${Date.now()}.jpg`,
          type: asset.type === 'image' ? 'image/jpeg' : asset.type || 'image/jpeg',
          size: asset.fileSize || 0,
        };

        setAttachedFiles(prev => [...prev, {
          file,
          preview: asset.uri,
          type: 'image'
        }]);
      } else {
        result = await DocumentPicker.getDocumentAsync({
          type: [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/plain',
          ],
          copyToCacheDirectory: true,
        });

        if (result.canceled) return;

        const asset = result.assets[0];

        // Validate file size (max 20MB for documents)
        if (asset.size && asset.size > 20 * 1024 * 1024) {
          toast({
            title: 'Archivo muy grande',
            description: 'El tamaño máximo permitido es 20MB por documento',
            variant: 'destructive',
          });
          return;
        }

        // Create file object for API
        const file = {
          uri: asset.uri,
          name: asset.name,
          type: asset.mimeType || 'application/octet-stream',
          size: asset.size || 0,
        };

        setAttachedFiles(prev => [...prev, {
          file,
          type: 'document'
        }]);
      }

      setShowAttachmentMenu(false);
    } catch (error) {
      console.error('Error selecting file:', error);
      toast({
        title: 'Error',
        description: 'No se pudo seleccionar el archivo',
        variant: 'destructive',
      });
    }
  };

  /**
   * Remove specific attached file
   */
  const handleRemoveFile = (fileToRemove: AttachedFile) => {
    setAttachedFiles(prev => prev.filter(f => f !== fileToRemove));
  };

  /**
   * Clear all attached files
   */
  const clearAllFiles = () => {
    setAttachedFiles([]);
  };

  /**
   * Execute actions from AI response (create user stories, tasks, etc.)
   */
  const executeActionsFromResponse = async (response: string) => {
    try {
      // Extract JSON blocks from response
      const jsonMatches = response.match(/```json\n([\s\S]*?)\n```/g);

      if (!jsonMatches) return;

      for (const match of jsonMatches) {
        const jsonString = match.replace(/```json\n/g, '').replace(/\n```/g, '');
        const actionData = JSON.parse(jsonString);

        // Handle different action types
        if (actionData.action === 'create_user_stories') {
          await createUserStories(actionData.items);
        } else if (actionData.action === 'delete_user_stories') {
          await deleteUserStories(actionData.items);
        } else if (actionData.action === 'create_tasks') {
          await createTasks(actionData.items);
        } else if (actionData.action === 'update_objectives') {
          await updateObjectives(actionData.objectives);
        }
      }
    } catch (error) {
      console.error('Error executing actions:', error);
    }
  };

  /**
   * Clean JSON blocks from AI response for display
   */
  const cleanResponseForDisplay = (response: string): string => {
    // Remove JSON code blocks (including partial ones during streaming)
    let cleaned = response.replace(/```json[\s\S]*?```/g, '');

    // Remove any remaining ``` markers
    cleaned = cleaned.replace(/```[\s\S]*?```/g, '');

    // Remove lines that look like JSON
    cleaned = cleaned.split('\n').filter(line => {
      const trimmed = line.trim();
      // Skip lines that are clearly JSON structure
      if (trimmed.startsWith('{') ||
          trimmed.startsWith('}') ||
          trimmed.startsWith('[') ||
          trimmed.startsWith(']') ||
          trimmed.includes('"action"') ||
          trimmed.includes('"items"') ||
          trimmed.includes('"title"') && trimmed.includes(':') ||
          trimmed.includes('"description"') && trimmed.includes(':')) {
        return false;
      }
      return true;
    }).join('\n');

    // Remove extra whitespace
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();

    return cleaned;
  };

  /**
   * Format text with markdown-like syntax
   */
  const formatMessageContent = (content: string): React.ReactNode => {
    // Split by lines to preserve structure
    const lines = content.split('\n');

    return lines.map((line, index) => {
      // Convert **text** to bold
      const formatted = line.replace(/\*\*(.+?)\*\*/g, '$1');

      return (
        <Text key={index} style={styles.messageText}>
          {formatted}
          {index < lines.length - 1 && '\n'}
        </Text>
      );
    });
  };

  /**
   * Create user stories from AI suggestion
   */
  const createUserStories = async (items: any[]) => {
    // Show "Generating" message
    const generatingMessage: ChatMessage = {
      id: `msg-${Date.now()}-generating`,
      role: 'assistant',
      content: `⏳ **Generando User Stories...**\n\nEstoy creando ${items.length} User ${items.length === 1 ? 'Story' : 'Stories'} y sus tareas asociadas en el backlog del proyecto. Esto tomará solo unos segundos...`,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, generatingMessage]);

    try {
      const createdStories = [];
      const createdTasks = [];

      for (const item of items) {
        const userStory = {
          title: item.title,
          description: item.description,
          priority: item.priority,
          storyPoints: item.storyPoints,
          acceptanceCriteria: item.acceptanceCriteria,
          status: item.status || 'pending',
          projectId: projectId,
          createdBy: user?.id,
          createdAt: new Date().toISOString(),
          aiGenerated: true,
        };

        const response = await fetch(createApiUrl('/userStories'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userStory),
        });

        const created = await response.json();
        createdStories.push(created);

        // Create tasks for this user story (MANDATORY)
        const tasksForStory = [
          {
            title: `Diseñar UI para ${item.title}`,
            description: `Crear mockups y diseño de interfaz para: ${item.description}`,
            userStoryId: created.id,
            assignedTo: null,
            status: 'todo',
            priority: item.priority,
            estimatedHours: Math.max(2, Math.floor(item.storyPoints * 0.5)),
            createdBy: user?.id,
            createdAt: new Date().toISOString(),
            aiGenerated: true,
          },
          {
            title: `Implementar backend para ${item.title}`,
            description: `Desarrollar lógica de negocio y APIs para: ${item.description}`,
            userStoryId: created.id,
            assignedTo: null,
            status: 'todo',
            priority: item.priority,
            estimatedHours: Math.max(4, Math.floor(item.storyPoints * 0.8)),
            createdBy: user?.id,
            createdAt: new Date().toISOString(),
            aiGenerated: true,
          },
          {
            title: `Implementar frontend para ${item.title}`,
            description: `Desarrollar componentes y vistas para: ${item.description}`,
            userStoryId: created.id,
            assignedTo: null,
            status: 'todo',
            priority: item.priority,
            estimatedHours: Math.max(3, Math.floor(item.storyPoints * 0.6)),
            createdBy: user?.id,
            createdAt: new Date().toISOString(),
            aiGenerated: true,
          },
          {
            title: `Testing para ${item.title}`,
            description: `Pruebas unitarias e integración para: ${item.description}`,
            userStoryId: created.id,
            assignedTo: null,
            status: 'todo',
            priority: item.priority,
            estimatedHours: Math.max(2, Math.floor(item.storyPoints * 0.4)),
            createdBy: user?.id,
            createdAt: new Date().toISOString(),
            aiGenerated: true,
          },
        ];

        // Create all tasks for this user story
        for (const task of tasksForStory) {
          try {
            const taskResponse = await fetch(createApiUrl('/tasks'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(task),
            });

            if (taskResponse.ok) {
              const createdTask = await taskResponse.json();
              createdTasks.push(createdTask);
            }
          } catch (error) {
            console.error(`Error creating task: ${task.title}`, error);
          }
        }
      }

      // Remove "generating" message
      setMessages((prev) => prev.filter(m => m.id !== generatingMessage.id));

      // Update user stories usage
      await updateUsage('userStories', items.length);

      // Show success message
      toast({
        title: '✅ User Stories creadas',
        description: `Se crearon ${createdStories.length} User Stories y ${createdTasks.length} tareas para el proyecto`,
      });

      // Add confirmation message to chat
      const confirmationMessage: ChatMessage = {
        id: `msg-${Date.now()}-system`,
        role: 'assistant',
        content: `✅ **¡Backlog actualizado!**\n\nSe ${createdStories.length === 1 ? 'creó' : 'crearon'} ${createdStories.length} User ${createdStories.length === 1 ? 'Story' : 'Stories'} y ${createdTasks.length} tareas exitosamente:\n\n${createdStories.map((s, i) => `**${i + 1}.** ${s.title} *(${s.storyPoints} pts)*`).join('\n')}\n\n🎯 **Cada User Story incluye 4 tareas:**\n- Diseño UI\n- Implementación Backend\n- Implementación Frontend\n- Testing\n\nPuedes verlas en la pestaña **Backlog** del proyecto.`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, confirmationMessage]);

      // Notificar al padre que hay nuevos datos (actualiza sin reload)
      if (onDataUpdate) {
        onDataUpdate();
      }
    } catch (error) {
      console.error('Error creating user stories:', error);

      // Remove "generating" message
      setMessages((prev) => prev.filter(m => m.id !== generatingMessage.id));

      toast({
        title: 'Error',
        description: 'No se pudieron crear las User Stories',
        variant: 'destructive',
      });

      // Add error message to chat
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        role: 'assistant',
        content: `❌ **Error al crear User Stories**\n\nHubo un problema al guardar las User Stories. Por favor, intenta nuevamente.`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  /**
   * Find User Stories by criteria (title, priority, status, story points)
   */
  const findUserStoriesByCriteria = (criteria: {
    title?: string;
    priority?: string;
    status?: string;
    storyPoints?: number;
    id?: string;
  }): any[] => {
    if (!projectContext.productBacklog) return [];

    return projectContext.productBacklog.filter((us: any) => {
      // Check ID first (exact match)
      if (criteria.id && us.id === criteria.id) return true;

      let matches = true;

      // Check title (partial match, case insensitive)
      if (criteria.title) {
        matches = matches && us.title.toLowerCase().includes(criteria.title.toLowerCase());
      }

      // Check priority (case insensitive)
      if (criteria.priority) {
        matches = matches && us.priority?.toLowerCase() === criteria.priority.toLowerCase();
      }

      // Check status
      if (criteria.status) {
        matches = matches && us.status?.toLowerCase() === criteria.status.toLowerCase();
      }

      // Check story points
      if (criteria.storyPoints !== undefined) {
        matches = matches && us.storyPoints === criteria.storyPoints;
      }

      return matches;
    });
  };

  /**
   * Delete user stories from AI suggestion
   */
  const deleteUserStories = async (items: any[]) => {
    // Show "Deleting" message
    const deletingMessage: ChatMessage = {
      id: `msg-${Date.now()}-deleting`,
      role: 'assistant',
      content: `🗑️ **Eliminando User Stories...**\n\nEstoy eliminando ${items.length} User ${items.length === 1 ? 'Story' : 'Stories'} del backlog del proyecto...`,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, deletingMessage]);

    try {
      const deletedStories = [];
      const errors = [];

      for (const item of items) {
        try {
          let userStoryId = item.id;

          // If no ID provided, try to find by criteria
          if (!userStoryId) {
            const matchingStories = findUserStoriesByCriteria({
              title: item.title,
              priority: item.priority,
              status: item.status,
              storyPoints: item.storyPoints,
            });

            if (matchingStories.length === 1) {
              userStoryId = matchingStories[0].id;
            } else if (matchingStories.length > 1) {
              errors.push(`Se encontraron múltiples coincidencias para: "${item.title}"`);
              continue;
            } else {
              errors.push(`No se encontró la User Story: "${item.title}"`);
              continue;
            }
          }

          const response = await fetch(createApiUrl(`/backlogs/${userStoryId}`), {
            method: 'DELETE',
          });

          if (response.ok) {
            deletedStories.push({ id: userStoryId, title: item.title || 'US sin título' });
          } else {
            errors.push(`Error al eliminar: "${item.title || userStoryId}"`);
          }
        } catch (error) {
          errors.push(`Error al eliminar: "${item.title || 'US desconocida'}"`);
        }
      }

      // Remove "deleting" message
      setMessages((prev) => prev.filter(m => m.id !== deletingMessage.id));

      if (deletedStories.length > 0) {
        // Show success message
        toast({
          title: '✅ User Stories eliminadas',
          description: `Se eliminaron ${deletedStories.length} User Stories del proyecto`,
        });

        // Add confirmation message to chat
        const confirmationMessage: ChatMessage = {
          id: `msg-${Date.now()}-system`,
          role: 'assistant',
          content: `✅ **¡Backlog actualizado!**\n\nSe ${deletedStories.length === 1 ? 'eliminó' : 'eliminaron'} ${deletedStories.length} User ${deletedStories.length === 1 ? 'Story' : 'Stories'} exitosamente:\n${deletedStories.map((s, i) => `${i + 1}. ${s.title}`).join('\n')}${errors.length > 0 ? `\n\n⚠️ **Advertencias:**\n${errors.join('\n')}` : ''}\n\nPuedes verificar los cambios en la pestaña **Backlog** del proyecto.`,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, confirmationMessage]);

        // Notificar al padre que hay nuevos datos (actualiza sin reload)
        if (onDataUpdate) {
          onDataUpdate();
        }
      } else {
        // All failed
        toast({
          title: 'Error',
          description: 'No se pudieron eliminar las User Stories',
          variant: 'destructive',
        });

        const errorMessage: ChatMessage = {
          id: `msg-${Date.now()}-error`,
          role: 'assistant',
          content: `❌ **Error al eliminar User Stories**\n\n${errors.join('\n')}\n\nPor favor, verifica los nombres o IDs e intenta nuevamente.`,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Error deleting user stories:', error);

      // Remove "deleting" message
      setMessages((prev) => prev.filter(m => m.id !== deletingMessage.id));

      toast({
        title: 'Error',
        description: 'No se pudieron eliminar las User Stories',
        variant: 'destructive',
      });

      // Add error message to chat
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        role: 'assistant',
        content: `❌ **Error al eliminar User Stories**\n\nHubo un problema al eliminar las User Stories. Por favor, intenta nuevamente.`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  /**
   * Create tasks from AI suggestion
   */
  const createTasks = async (items: any[]) => {
    // TODO: Implement task creation
    toast({
      title: 'Funcionalidad pendiente',
      description: 'La creación de tareas estará disponible pronto',
    });
  };

  /**
   * Update project objectives from AI suggestion
   */
  const updateObjectives = async (objectives: string[]) => {
    // TODO: Implement objectives update
    toast({
      title: 'Funcionalidad pendiente',
      description: 'La actualización de objetivos estará disponible pronto',
    });
  };

  const handleSend = async () => {
    if ((!input.trim() && attachedFiles.length === 0) || isLoading) return;

    // Check limits (10 tokens per file + 5 base)
    const tokensRequired = attachedFiles.length > 0 ? 5 + (attachedFiles.length * 10) : 5;
    if (!checkLimits('tokens', tokensRequired)) {
      toast({
        title: 'Límite alcanzado',
        description: 'Has alcanzado el límite de tokens. Actualiza a Premium para continuar.',
        variant: 'destructive',
      });
      return;
    }

    // Build file labels
    let fileLabels: string[] = [];
    if (attachedFiles.length > 0) {
      fileLabels = attachedFiles.map(file => {
        if (file.type === 'image') {
          return `📷 [Imagen: ${file.file.name}]`;
        } else {
          return `📄 [Documento: ${file.file.name}]`;
        }
      });
    }

    // Create user message content
    let messageContent = '';
    if (input.trim() && attachedFiles.length > 0) {
      // Both text and files: show text + file labels
      messageContent = `${input}\n\n${fileLabels.join('\n')}`;
    } else if (attachedFiles.length > 0) {
      // Only files: show file labels
      messageContent = fileLabels.join('\n');
    } else {
      // Only text
      messageContent = input;
    }

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: messageContent,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    const currentFiles = [...attachedFiles];
    setInput('');
    clearAllFiles();
    setIsLoading(true);
    setStreamingMessage('');

    try {
      // Create proper prompt for file analysis
      let promptText = currentInput;
      if (!promptText && currentFiles.length > 0) {
        if (currentFiles.length === 1) {
          if (currentFiles[0].type === 'image') {
            promptText = 'Analiza esta imagen y dame información relevante para el proyecto';
          } else {
            promptText = 'Analiza este documento y extrae la información relevante para el proyecto';
          }
        } else {
          promptText = `Analiza estos ${currentFiles.length} archivos y extrae toda la información relevante para el proyecto`;
        }
      }

      const response = await geminiService.chat(
        projectContext,
        messages,
        promptText
      );

      // Clean response (remove JSON blocks)
      const cleanedResponse = cleanResponseForDisplay(response);

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: cleanedResponse,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setStreamingMessage('');

      // Check if response contains actionable JSON
      await executeActionsFromResponse(response);

      // Update token usage
      await updateUsage('tokens', tokensRequired);
    } catch (error) {
      console.error('Error in chat:', error);
      toast({
        title: 'Error',
        description: 'No se pudo obtener respuesta de la IA. Verifica tu conexión.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: any) => {
    // Handle enter key for mobile
    if (e.nativeEvent.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Ionicons name="chatbubble-ellipses-outline" size={24} color="#3b82f6" />
            <Text style={styles.title}>Chat con IA - {projectContext.projectName}</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.content}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="chatbubble-ellipses-outline" size={48} color="#d1d5db" />
              <Text style={styles.emptyStateText}>
                Inicia una conversación sobre este proyecto.
                {'\n'}
                Puedo ayudarte a analizar, mejorar y gestionar tu proyecto.
              </Text>
            </View>
          )}

          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageContainer,
                message.role === 'user' ? styles.userMessage : styles.assistantMessage
              ]}
            >
              {message.role === 'assistant' && (
                <Avatar style={styles.messageAvatar}>
                  <AvatarFallback style={styles.botAvatar}>
                    <Ionicons name="sparkles" size={16} color="#ffffff" />
                  </AvatarFallback>
                </Avatar>
              )}

              <View style={[
                styles.messageBubble,
                message.role === 'user' ? styles.userBubble : styles.assistantBubble
              ]}>
                {formatMessageContent(message.content)}
                <Text style={styles.messageTime}>
                  {new Date(message.timestamp).toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>

              {message.role === 'user' && (
                <Avatar style={styles.messageAvatar}>
                  <AvatarFallback style={styles.userAvatar}>
                    <Ionicons name="person" size={16} color="#ffffff" />
                  </AvatarFallback>
                </Avatar>
              )}
            </View>
          ))}

          {/* Streaming message */}
          {isLoading && streamingMessage && (
            <View style={[styles.messageContainer, styles.assistantMessage]}>
              <Avatar style={styles.messageAvatar}>
                <AvatarFallback style={styles.botAvatar}>
                  <Ionicons name="sparkles" size={16} color="#ffffff" />
                </AvatarFallback>
              </Avatar>
              <View style={[styles.messageBubble, styles.assistantBubble]}>
                {formatMessageContent(streamingMessage)}
              </View>
            </View>
          )}

          {/* Loading indicator */}
          {isLoading && !streamingMessage && (
            <View style={[styles.messageContainer, styles.assistantMessage]}>
              <Avatar style={styles.messageAvatar}>
                <AvatarFallback style={styles.botAvatar}>
                  <Ionicons name="sparkles" size={16} color="#ffffff" />
                </AvatarFallback>
              </Avatar>
              <View style={[styles.messageBubble, styles.assistantBubble]}>
                <ActivityIndicator size="small" color="#3b82f6" />
              </View>
            </View>
          )}
        </ScrollView>

        {/* File attachments preview */}
        {attachedFiles.length > 0 && (
          <View style={styles.attachmentsContainer}>
            <View style={styles.attachmentsHeader}>
              <Text style={styles.attachmentsCount}>
                {attachedFiles.length} archivo(s) adjuntado(s) - {(attachedFiles.reduce((sum, f) => sum + (f.file.size || 0), 0) / 1024 / 1024).toFixed(2)} MB total
              </Text>
              <Button
                variant="ghost"
                onPress={clearAllFiles}
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>Limpiar todo</Text>
              </Button>
            </View>
            {attachedFiles.map((file, index) => (
              <View key={index} style={styles.attachmentItem}>
                <Ionicons
                  name={file.type === 'image' ? 'image-outline' : 'document-outline'}
                  size={20}
                  color="#6b7280"
                />
                <View style={styles.attachmentInfo}>
                  <Text style={styles.attachmentName} numberOfLines={1}>
                    {file.file.name}
                  </Text>
                  <Text style={styles.attachmentSize}>
                    {(file.file.size / 1024 / 1024).toFixed(2)} MB
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleRemoveFile(file)}
                  style={styles.removeButton}
                >
                  <Ionicons name="close" size={16} color="#6b7280" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Attachment menu */}
        {showAttachmentMenu && (
          <View style={styles.attachmentMenu}>
            <TouchableOpacity
              style={styles.attachmentOption}
              onPress={() => handleFileSelect('image')}
            >
              <Ionicons name="image-outline" size={20} color="#3b82f6" />
              <Text style={styles.attachmentOptionText}>Adjuntar imagen</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.attachmentOption}
              onPress={() => handleFileSelect('document')}
            >
              <Ionicons name="document-outline" size={20} color="#3b82f6" />
              <Text style={styles.attachmentOptionText}>Adjuntar documento</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={[
              styles.attachButton,
              (isLoading || attachedFiles.length >= 5) && styles.attachButtonDisabled
            ]}
            onPress={() => setShowAttachmentMenu(!showAttachmentMenu)}
            disabled={isLoading || attachedFiles.length >= 5}
          >
            <Ionicons name="attach" size={20} color={attachedFiles.length >= 5 ? "#9ca3af" : "#6b7280"} />
            {attachedFiles.length > 0 && (
              <View style={styles.attachBadge}>
                <Text style={styles.attachBadgeText}>{attachedFiles.length}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={handleSend}
            placeholder={attachedFiles.length > 0 ? "Describe los archivos (opcional)..." : "Escribe tu mensaje..."}
            editable={!isLoading}
            multiline
            blurOnSubmit={false}
          />

          <TouchableOpacity
            style={[
              styles.sendButton,
              (isLoading || (!input.trim() && attachedFiles.length === 0)) && styles.sendButtonDisabled
            ]}
            onPress={handleSend}
            disabled={isLoading || (!input.trim() && attachedFiles.length === 0)}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Ionicons name="send" size={20} color="#ffffff" />
            )}
          </TouchableOpacity>
        </View>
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
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
    color: '#111827',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 24,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  userMessage: {
    justifyContent: 'flex-end',
  },
  assistantMessage: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    marginHorizontal: 8,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: '#3b82f6',
  },
  assistantBubble: {
    backgroundColor: '#f3f4f6',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  messageTime: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
    textAlign: 'right',
  },
  attachmentsContainer: {
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  attachmentsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  attachmentsCount: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1,
  },
  clearButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearButtonText: {
    fontSize: 12,
    color: '#6b7280',
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#ffffff',
    borderRadius: 6,
    marginBottom: 4,
  },
  attachmentInfo: {
    flex: 1,
    marginLeft: 8,
  },
  attachmentName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  attachmentSize: {
    fontSize: 12,
    color: '#6b7280',
  },
  removeButton: {
    padding: 4,
  },
  attachmentMenu: {
    position: 'absolute',
    bottom: 80,
    left: 20,
    right: 20,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  attachmentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  attachmentOptionText: {
    fontSize: 16,
    color: '#3b82f6',
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  attachButtonDisabled: {
    opacity: 0.5,
  },
  attachBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  attachBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    maxHeight: 100,
    marginRight: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  // Custom component styles
  card: {
    borderRadius: 8,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  dropdownMenu: {
    position: 'relative',
  },
  dropdownContent: {
    position: 'absolute',
    top: '100%',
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
  dropdownContentStart: {
    left: 0,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#374151',
  },
  botAvatar: {
    backgroundColor: '#10b981',
  },
  userAvatar: {
    backgroundColor: '#6b7280',
  },
});