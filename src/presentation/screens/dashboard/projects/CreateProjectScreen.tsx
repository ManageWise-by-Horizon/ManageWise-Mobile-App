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
import { useAuth } from '../../../providers/AuthProvider';
import { createApiUrl } from '../../../../infrastructure/services/api-config';
import { logger } from '../../../../infrastructure/utils/logger';
import { RootStackParamList } from '../../../navigation/AppNavigator';

type CreateProjectScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CreateProject'>;

const CreateProjectScreen: React.FC = () => {
  const navigation = useNavigation<CreateProjectScreenNavigationProp>();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'active' as 'active' | 'completed' | 'on_hold',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateProject = async () => {
    // Validación
    if (!formData.name.trim()) {
      Alert.alert('Error', 'El nombre del proyecto es requerido');
      return;
    }

    if (!formData.description.trim()) {
      Alert.alert('Error', 'La descripción del proyecto es requerida');
      return;
    }

    try {
      setIsLoading(true);
      logger.info('Creating project manually', { name: formData.name });

      // Crear el proyecto
      const newProject = {
        ...formData,
        ownerId: user?.id,
        members: [user?.id],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const response = await fetch(createApiUrl('/projects'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProject),
      });

      if (!response.ok) {
        throw new Error('Error al crear el proyecto');
      }

      const createdProject = await response.json();
      logger.info('Project created successfully', { projectId: createdProject.id });

      // Crear permisos para el propietario
      await createProjectOwnerPermissions(createdProject.id);

      Alert.alert(
        '¡Éxito!',
        'Proyecto creado correctamente',
        [
          {
            text: 'Ver Proyecto',
            onPress: () => navigation.navigate('ProjectDetail', { projectId: createdProject.id }),
          },
          {
            text: 'Ver Todos',
            onPress: () => navigation.navigate('Projects'),
          },
        ]
      );
    } catch (error) {
      logger.error('Error creating project', error);
      Alert.alert('Error', 'No se pudo crear el proyecto. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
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

  const navigateToAIGeneration = () => {
    navigation.navigate('AIGeneration');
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
        {/* Header Info */}
        <View style={styles.headerInfo}>
          <Ionicons name="folder-open" size={48} color="#3b82f6" />
          <Text style={styles.headerTitle}>Crear Nuevo Proyecto</Text>
          <Text style={styles.headerSubtitle}>
            Completa la información básica de tu proyecto
          </Text>
        </View>

        {/* AI Generation Button */}
        <TouchableOpacity
          style={styles.aiButton}
          onPress={navigateToAIGeneration}
        >
          <View style={styles.aiButtonContent}>
            <Ionicons name="sparkles" size={24} color="#8b5cf6" />
            <View style={styles.aiButtonText}>
              <Text style={styles.aiButtonTitle}>Generar con IA</Text>
              <Text style={styles.aiButtonSubtitle}>
                Deja que Gemini AI cree el proyecto por ti
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#8b5cf6" />
          </View>
        </TouchableOpacity>

        {/* Form */}
        <View style={styles.form}>
          {/* Nombre */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Nombre del Proyecto <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Sistema de Gestión de Inventarios"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              editable={!isLoading}
            />
          </View>

          {/* Descripción */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Descripción <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe el objetivo y alcance del proyecto..."
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!isLoading}
            />
          </View>

          {/* Estado */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Estado Inicial</Text>
            <View style={styles.statusButtons}>
              {[
                { key: 'active', label: 'Activo', icon: 'checkmark-circle', color: '#10b981' },
                { key: 'on_hold', label: 'En Espera', icon: 'pause-circle', color: '#f59e0b' },
              ].map((status) => (
                <TouchableOpacity
                  key={status.key}
                  style={[
                    styles.statusButton,
                    formData.status === status.key && styles.statusButtonActive,
                    formData.status === status.key && { borderColor: status.color },
                  ]}
                  onPress={() => setFormData({ ...formData, status: status.key as any })}
                  disabled={isLoading}
                >
                  <Ionicons
                    name={status.icon as any}
                    size={20}
                    color={formData.status === status.key ? status.color : '#6b7280'}
                  />
                  <Text
                    style={[
                      styles.statusButtonText,
                      formData.status === status.key && { color: status.color },
                    ]}
                  >
                    {status.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => navigation.goBack()}
            disabled={isLoading}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.createButton, isLoading && styles.buttonDisabled]}
            onPress={handleCreateProject}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <ActivityIndicator size="small" color="#ffffff" />
                <Text style={styles.createButtonText}>Creando...</Text>
              </>
            ) : (
              <>
                <Ionicons name="checkmark" size={20} color="#ffffff" />
                <Text style={styles.createButtonText}>Crear Proyecto</Text>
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
  headerInfo: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 12,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  aiButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#8b5cf6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  aiButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aiButtonText: {
    flex: 1,
  },
  aiButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8b5cf6',
    marginBottom: 2,
  },
  aiButtonSubtitle: {
    fontSize: 12,
    color: '#6b7280',
  },
  form: {
    gap: 20,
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
    minHeight: 100,
    paddingTop: 12,
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
  },
  statusButtonActive: {
    backgroundColor: '#f9fafb',
    borderWidth: 2,
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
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
  createButton: {
    backgroundColor: '#3b82f6',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default CreateProjectScreen;
