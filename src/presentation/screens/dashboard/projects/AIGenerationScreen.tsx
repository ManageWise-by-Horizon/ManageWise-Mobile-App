import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../../providers/AuthProvider';
import { createApiUrl } from '../../../../infrastructure/services/api-config';
import { geminiService } from '../../../../infrastructure/services/gemini.service';
import { logger } from '../../../../infrastructure/utils/logger';
import { RootStackParamList } from '../../../navigation/AppNavigator';

type AIGenerationScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AIGeneration'>;

interface AttachedFile {
  uri: string;
  name: string;
  type: string;
  size: number;
}

const AIGenerationScreen: React.FC = () => {
  const navigation = useNavigation<AIGenerationScreenNavigationProp>();
  const { user } = useAuth();

  const [objective, setObjective] = useState('');
  const [context, setContext] = useState('');
  const [constraints, setConstraints] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationLog, setGenerationLog] = useState<string[]>([]);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        multiple: true,
      });

      if (!result.canceled && result.assets) {
        const newFiles: AttachedFile[] = result.assets.map(asset => ({
          uri: asset.uri,
          name: asset.name,
          type: asset.mimeType || 'application/octet-stream',
          size: asset.size || 0,
        }));

        // Validar tamaño (máx 20MB por archivo)
        const oversizedFiles = newFiles.filter(file => file.size > 20 * 1024 * 1024);
        if (oversizedFiles.length > 0) {
          Alert.alert('Error', 'Algunos archivos exceden el tamaño máximo de 20MB');
          return;
        }

        // Validar total de archivos (máx 10)
        if (attachedFiles.length + newFiles.length > 10) {
          Alert.alert('Error', 'Puedes adjuntar un máximo de 10 archivos');
          return;
        }

        setAttachedFiles([...attachedFiles, ...newFiles]);
      }
    } catch (error) {
      logger.error('Error picking document', error);
      Alert.alert('Error', 'No se pudo seleccionar el archivo');
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso Denegado', 'Necesitamos permiso para acceder a tus fotos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets) {
        const newFiles: AttachedFile[] = result.assets.map(asset => ({
          uri: asset.uri,
          name: `image_${Date.now()}.jpg`,
          type: 'image/jpeg',
          size: asset.fileSize || 0,
        }));

        if (attachedFiles.length + newFiles.length > 10) {
          Alert.alert('Error', 'Puedes adjuntar un máximo de 10 archivos');
          return;
        }

        setAttachedFiles([...attachedFiles, ...newFiles]);
      }
    } catch (error) {
      logger.error('Error picking image', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles(attachedFiles.filter((_, i) => i !== index));
  };

  const handleGenerateWithAI = async () => {
    // Validación
    if (!objective.trim()) {
      Alert.alert('Error', 'El objetivo del proyecto es requerido');
      return;
    }

    try {
      setIsGenerating(true);
      setGenerationLog([]);
      
      // Log inicial
      setGenerationLog(['🤖 Iniciando generación con Gemini AI...']);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Preparar prompt mejorado
      setGenerationLog(prev => [...prev, '📝 Preparando información para Gemini...']);
      
      const structuredPrompt = {
        objective: objective,
        role: user?.role || 'team_member',
        context: context || 'Proyecto general de desarrollo de software',
        constraints: constraints || 'Sin restricciones especiales',
      };

      // Generar con Gemini
      setGenerationLog(prev => [...prev, '🎯 Consultando a Gemini AI...']);
      
      const result = await geminiService.generateProject(structuredPrompt);
      
      if (!result) {
        throw new Error('Gemini no pudo generar el proyecto');
      }

      setGenerationLog(prev => [...prev, '✅ Proyecto generado por IA']);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Crear proyecto
      setGenerationLog(prev => [...prev, '💾 Guardando proyecto en la base de datos...']);
      
      const newProject = {
        name: result.projectName || objective,
        description: result.description || `Proyecto generado automáticamente: ${objective}`,
        status: 'active',
        ownerId: user?.id,
        members: [user?.id],
        aiGenerated: true,
        aiMetadata: {
          objective,
          context,
          constraints,
          generatedAt: new Date().toISOString(),
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const projectResponse = await fetch(createApiUrl('/projects'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProject),
      });

      if (!projectResponse.ok) {
        throw new Error('Error al crear el proyecto');
      }

      const createdProject = await projectResponse.json();
      logger.info('AI Project created successfully', { projectId: createdProject.id });

      // Crear permisos
      setGenerationLog(prev => [...prev, '🔐 Configurando permisos...']);
      await createProjectOwnerPermissions(createdProject.id);

      // Crear backlog y historias de usuario
      if (result.productBacklog && result.productBacklog.length > 0) {
        setGenerationLog(prev => [...prev, '📋 Creando backlog y user stories...']);
        await createBacklogAndUserStories(createdProject.id, result.productBacklog);
      }

      // Crear OKRs si hay métricas de éxito
      if (result.successMetrics && result.successMetrics.length > 0) {
        setGenerationLog(prev => [...prev, '🎯 Creando OKRs...']);
        await createOKRs(createdProject.id, result);
      }

      setGenerationLog(prev => [...prev, '🎉 ¡Proyecto generado con éxito!']);
      
      // Navegar al proyecto
      setTimeout(() => {
        Alert.alert(
          '¡Éxito!',
          'Proyecto generado con IA correctamente',
          [
            {
              text: 'Ver Proyecto',
              onPress: () => navigation.navigate('ProjectDetail', { projectId: createdProject.id }),
            },
          ]
        );
      }, 1000);

    } catch (error) {
      logger.error('Error generating project with AI', error);
      setGenerationLog(prev => [...prev, `❌ Error: ${error instanceof Error ? error.message : 'Error desconocido'}`]);
      Alert.alert('Error', 'No se pudo generar el proyecto con IA. Intenta nuevamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const createProjectOwnerPermissions = async (projectId: string) => {
    try {
      const permissions = {
        userId: user?.id,
        projectId: projectId,
        role: 'owner',
        canEdit: true,
        canDelete: true,
        canInvite: true,
        canManageRoles: true,
        createdAt: new Date().toISOString(),
      };

      await fetch(createApiUrl('/permissions'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(permissions),
      });
    } catch (error) {
      logger.error('Error creating project permissions', error);
    }
  };

  const createBacklogAndUserStories = async (projectId: string, backlogItems: any[]) => {
    try {
      // Crear backlog
      const backlog = {
        projectId,
        name: 'Product Backlog',
        description: 'Backlog principal del proyecto',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const backlogResponse = await fetch(createApiUrl('/backlogs'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(backlog),
      });

      const createdBacklog = await backlogResponse.json();

      // Crear user stories
      for (const item of backlogItems) {
        const userStory = {
          title: item.title,
          description: item.description,
          acceptanceCriteria: item.acceptanceCriteria || [],
          priority: item.priority || 'medium',
          storyPoints: item.storyPoints || 3,
          status: 'pending',
          backlogId: createdBacklog.id,
          projectId,
          createdBy: user?.id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        await fetch(createApiUrl('/userStories'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userStory),
        });
      }
    } catch (error) {
      logger.error('Error creating backlog and user stories', error);
    }
  };

  const createOKRs = async (projectId: string, aiResult: any) => {
    try {
      if (!aiResult.successMetrics || aiResult.successMetrics.length === 0) return;

      const okr = {
        projectId,
        objective: aiResult.projectName || 'Objetivo Principal del Proyecto',
        description: aiResult.description || '',
        keyResults: aiResult.successMetrics.slice(0, 3).map((metric: string, index: number) => ({
          description: metric,
          target: 100,
          current: 0,
          unit: 'percentage',
          order: index,
        })),
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 días
        status: 'active',
        createdBy: user?.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await fetch(createApiUrl('/okrs'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(okr),
      });
    } catch (error) {
      logger.error('Error creating OKRs', error);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="sparkles" size={40} color="#8b5cf6" />
          </View>
          <Text style={styles.headerTitle}>Generar con Gemini AI</Text>
          <Text style={styles.headerSubtitle}>
            Describe tu proyecto y deja que la IA cree todo por ti
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Objetivo */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Objetivo del Proyecto <Text style={styles.required}>*</Text>
            </Text>
            <Text style={styles.hint}>
              ¿Qué problema resolverá este proyecto? ¿Cuál es su propósito principal?
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Ej: Desarrollar un sistema de gestión de inventarios para optimizar el control de stock en tiempo real..."
              value={objective}
              onChangeText={setObjective}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!isGenerating}
            />
          </View>

          {/* Contexto */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Contexto Adicional (Opcional)</Text>
            <Text style={styles.hint}>
              Información sobre usuarios, tecnologías, plazos, etc.
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Ej: Para una empresa con 50 empleados, usando React Native y Node.js, plazo de 3 meses..."
              value={context}
              onChangeText={setContext}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              editable={!isGenerating}
            />
          </View>

          {/* Restricciones */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Restricciones (Opcional)</Text>
            <Text style={styles.hint}>
              Limitaciones de presupuesto, recursos, tecnología, etc.
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Ej: Presupuesto limitado, equipo de 3 desarrolladores, debe ser compatible con iOS y Android..."
              value={constraints}
              onChangeText={setConstraints}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              editable={!isGenerating}
            />
          </View>

          {/* Archivos Adjuntos */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Archivos Adjuntos (Opcional)</Text>
            <Text style={styles.hint}>
              📷 📄 Gemini puede extraer información de imágenes y documentos
            </Text>
            
            <View style={styles.fileButtons}>
              <TouchableOpacity
                style={styles.fileButton}
                onPress={pickDocument}
                disabled={isGenerating}
              >
                <Ionicons name="document-text" size={20} color="#3b82f6" />
                <Text style={styles.fileButtonText}>Documento</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.fileButton}
                onPress={pickImage}
                disabled={isGenerating}
              >
                <Ionicons name="image" size={20} color="#3b82f6" />
                <Text style={styles.fileButtonText}>Imagen</Text>
              </TouchableOpacity>
            </View>

            {/* Lista de archivos */}
            {attachedFiles.length > 0 && (
              <View style={styles.filesList}>
                {attachedFiles.map((file, index) => (
                  <View key={index} style={styles.fileItem}>
                    <Ionicons
                      name={file.type.startsWith('image/') ? 'image' : 'document-text'}
                      size={20}
                      color="#6b7280"
                    />
                    <Text style={styles.fileName} numberOfLines={1}>
                      {file.name}
                    </Text>
                    <Text style={styles.fileSize}>
                      {(file.size / 1024).toFixed(1)} KB
                    </Text>
                    <TouchableOpacity onPress={() => removeFile(index)} disabled={isGenerating}>
                      <Ionicons name="close-circle" size={20} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Generation Log */}
        {generationLog.length > 0 && (
          <View style={styles.logContainer}>
            <Text style={styles.logTitle}>Progreso de Generación:</Text>
            {generationLog.map((log, index) => (
              <Text key={index} style={styles.logItem}>
                {log}
              </Text>
            ))}
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => navigation.goBack()}
            disabled={isGenerating}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.generateButton, isGenerating && styles.buttonDisabled]}
            onPress={handleGenerateWithAI}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <ActivityIndicator size="small" color="#ffffff" />
                <Text style={styles.generateButtonText}>Generando...</Text>
              </>
            ) : (
              <>
                <Ionicons name="sparkles" size={20} color="#ffffff" />
                <Text style={styles.generateButtonText}>Generar con IA</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 10,
  },
  headerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f3e8ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  form: {
    gap: 24,
  },
  formGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  required: {
    color: '#ef4444',
  },
  hint: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12,
  },
  fileButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  fileButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#3b82f6',
    borderRadius: 8,
    padding: 12,
  },
  fileButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3b82f6',
  },
  filesList: {
    gap: 8,
    marginTop: 8,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
  },
  fileName: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  fileSize: {
    fontSize: 12,
    color: '#6b7280',
  },
  logContainer: {
    backgroundColor: '#1f2937',
    borderRadius: 8,
    padding: 16,
    marginTop: 24,
  },
  logTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
    marginBottom: 12,
  },
  logItem: {
    fontSize: 13,
    color: '#d1d5db',
    marginBottom: 6,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  generateButton: {
    backgroundColor: '#8b5cf6',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default AIGenerationScreen;
