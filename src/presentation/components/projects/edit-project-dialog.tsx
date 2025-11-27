import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useToast } from '../../hooks/use-toast';
import { createApiUrl } from '../../../infrastructure/services/api-config';

interface Project {
  id: string;
  name: string;
  description: string;
  objectives: string[];
  timeline: {
    start?: string;
    end?: string;
    startDate?: string;
    estimatedEndDate?: string;
  };
  members: string[];
  createdBy: string;
  createdAt: string;
  status: string;
}

interface EditProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
  onProjectUpdated: () => void;
}

export function EditProjectDialog({
  open,
  onOpenChange,
  project,
  onProjectUpdated,
}: EditProjectDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    objectives: '',
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
  });

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  // Initialize form data when project changes
  useEffect(() => {
    if (project && open) {
      setFormData({
        name: project.name,
        description: project.description,
        objectives: project.objectives.join('\n'),
        startDate: project.timeline.startDate ? new Date(project.timeline.startDate) : undefined,
        endDate: project.timeline.estimatedEndDate ? new Date(project.timeline.estimatedEndDate) : undefined,
      });
    }
  }, [project, open]);

  const handleSubmit = async () => {
    // Validación de fechas
    if (formData.startDate && formData.endDate && formData.startDate >= formData.endDate) {
      toast({
        title: "Error de validación",
        description: "La fecha de finalización debe ser posterior a la fecha de inicio",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const updatedProject = {
        ...project,
        name: formData.name,
        description: formData.description,
        objectives: formData.objectives.split('\n').filter(obj => obj.trim() !== ''),
        timeline: {
          ...project.timeline,
          startDate: formData.startDate?.toISOString(),
          estimatedEndDate: formData.endDate?.toISOString(),
        }
      };

      // Real API call
      const response = await fetch(createApiUrl(`/projects/${project.id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProject),
      });

      if (!response.ok) {
        throw new Error('Failed to update project');
      }

      toast({
        title: "Proyecto actualizado",
        description: "Los cambios se han guardado correctamente.",
      });

      onProjectUpdated();
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating project:', error);
      toast({
        title: "Error",
        description: "No se pudo actualizar el proyecto.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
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
            <Ionicons name="create-outline" size={24} color="#3b82f6" />
            <Text style={styles.title}>Editar Proyecto</Text>
          </View>
          <TouchableOpacity onPress={() => onOpenChange(false)} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        <Text style={styles.description}>
          Actualiza la información del proyecto.
        </Text>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombre del proyecto *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(value) => setFormData({ ...formData, name: value })}
                placeholder="Nombre del proyecto"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Descripción *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(value) => setFormData({ ...formData, description: value })}
                placeholder="Descripción del proyecto"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Objetivos (uno por línea)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.objectives}
                onChangeText={(value) => setFormData({ ...formData, objectives: value })}
                placeholder="Objetivo 1&#10;Objetivo 2&#10;Objetivo 3"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.dateGrid}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Fecha de inicio</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowStartDatePicker(true)}
                >
                  <Ionicons name="calendar-outline" size={16} color="#6b7280" />
                  <Text style={[styles.dateButtonText, !formData.startDate && styles.placeholderText]}>
                    {formData.startDate ? formatDate(formData.startDate) : "Seleccionar fecha"}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Fecha estimada de fin</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowEndDatePicker(true)}
                >
                  <Ionicons name="calendar-outline" size={16} color="#6b7280" />
                  <Text style={[styles.dateButtonText, !formData.endDate && styles.placeholderText]}>
                    {formData.endDate ? formatDate(formData.endDate) : "Seleccionar fecha"}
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
            style={[styles.button, styles.primaryButton, (isLoading || !formData.name.trim() || !formData.description.trim()) && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={isLoading || !formData.name.trim() || !formData.description.trim()}
          >
            {isLoading ? (
              <View style={styles.buttonContent}>
                <Ionicons name="reload-outline" size={16} color="#9ca3af" />
                <Text style={styles.disabledButtonText}>Guardando...</Text>
              </View>
            ) : (
              <View style={styles.buttonContent}>
                <Ionicons name="checkmark-outline" size={16} color="#ffffff" />
                <Text style={styles.primaryButtonText}>Guardar cambios</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Date Pickers */}
        {showStartDatePicker && (
          <DateTimePicker
            value={formData.startDate || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setShowStartDatePicker(false);
              if (selectedDate) {
                setFormData({ ...formData, startDate: selectedDate });
              }
            }}
          />
        )}

        {showEndDatePicker && (
          <DateTimePicker
            value={formData.endDate || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setShowEndDatePicker(false);
              if (selectedDate) {
                setFormData({ ...formData, endDate: selectedDate });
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
});