import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { createApiUrl, apiRequest } from '../../../infrastructure/services/api-config';

interface KeyResult {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'at_risk';
}

interface OKR {
  id: string;
  projectId: string;
  title: string;
  description: string;
  type: 'objective';
  ownerId: string;
  quarter: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'at_risk';
  progress: number;
  startDate: string;
  endDate: string;
  createdAt: string;
  keyResults: KeyResult[];
}

interface User {
  id: string;
  name: string;
  avatar?: string;
}

interface EditOKRDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  okr: OKR | null;
  projectName: string;
  members: User[];
  onOKRUpdated: () => void;
}

const QUARTERS = [
  'Q1 2026',
  'Q2 2026',
  'Q3 2026',
  'Q4 2026',
];

const UNITS = [
  { value: 'percentage', label: 'Porcentaje (%)' },
  { value: 'users', label: 'Usuarios' },
  { value: 'seconds', label: 'Segundos' },
  { value: 'rating', label: 'Calificación (estrellas)' },
  { value: 'tickets', label: 'Tickets' },
  { value: 'integrations', label: 'Integraciones' },
  { value: 'amount', label: 'Cantidad' },
  { value: 'currency', label: 'Moneda' },
];

const STATUS_OPTIONS = [
  { value: 'not_started', label: 'No iniciado' },
  { value: 'in_progress', label: 'En progreso' },
  { value: 'at_risk', label: 'En riesgo' },
  { value: 'completed', label: 'Completado' },
];

export function EditOKRDialog({
  open,
  onOpenChange,
  okr,
  projectName,
  members,
  onOKRUpdated,
}: EditOKRDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // Datos del OKR
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [quarter, setQuarter] = useState('');
  const [status, setStatus] = useState<'not_started' | 'in_progress' | 'completed' | 'at_risk'>('not_started');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Key Results
  const [keyResults, setKeyResults] = useState<KeyResult[]>([]);

  // Guardar valores originales para detectar cambios
  const [originalProgress, setOriginalProgress] = useState(0);

  // Cargar datos del OKR cuando se abre el diálogo
  useEffect(() => {
    if (okr && open) {
      setTitle(okr.title);
      setDescription(okr.description);
      setOwnerId(okr.ownerId);
      setQuarter(okr.quarter);
      setStatus(okr.status);
      setStartDate(okr.startDate ? new Date(okr.startDate).toISOString().split('T')[0] : '');
      setEndDate(okr.endDate ? new Date(okr.endDate).toISOString().split('T')[0] : '');
      setKeyResults([...okr.keyResults]);
      setOriginalProgress(okr.progress);
    }
  }, [okr, open]);

  const handleAddKeyResult = () => {
    const newKR: KeyResult = {
      id: `kr_${Math.random().toString(36).substr(2, 4)}`,
      title: '',
      description: '',
      targetValue: 0,
      currentValue: 0,
      unit: 'percentage',
      status: 'not_started',
    };
    setKeyResults([...keyResults, newKR]);
  };

  const handleRemoveKeyResult = (index: number) => {
    if (keyResults.length > 1) {
      setKeyResults(keyResults.filter((_, i) => i !== index));
    }
  };

  const handleKeyResultChange = (index: number, field: keyof KeyResult, value: any) => {
    const updatedKeyResults = [...keyResults];
    updatedKeyResults[index] = {
      ...updatedKeyResults[index],
      [field]: value,
    };
    setKeyResults(updatedKeyResults);
  };

  const calculateProgress = () => {
    if (keyResults.length === 0) return 0;

    const totalProgress = keyResults.reduce((sum, kr) => {
      const krProgress = kr.unit === 'seconds'
        ? Math.max(0, Math.min(100, ((kr.targetValue - kr.currentValue + kr.targetValue) / kr.targetValue) * 100))
        : Math.min(100, (kr.currentValue / kr.targetValue) * 100);
      return sum + (isNaN(krProgress) ? 0 : krProgress);
    }, 0);

    return Math.round(totalProgress / keyResults.length);
  };

  // Helper function para validaciones con toast
  const showValidationError = (description: string) => {
    toast({
      title: 'Error de validación',
      description,
      variant: 'destructive',
    });
    return false;
  };

  const validateForm = () => {
    if (!title.trim()) return showValidationError('El título del objetivo es requerido');
    if (!description.trim()) return showValidationError('La descripción del objetivo es requerida');
    if (!ownerId) return showValidationError('Debe seleccionar un responsable');
    if (!quarter) return showValidationError('Debe seleccionar un trimestre');
    if (!startDate || !endDate) return showValidationError('Las fechas de inicio y fin son requeridas');

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start >= end) {
      return showValidationError('La fecha de fin debe ser posterior a la fecha de inicio');
    }

    // Validar Key Results
    for (let i = 0; i < keyResults.length; i++) {
      const kr = keyResults[i];
      const krNum = i + 1;

      if (!kr.title?.trim()) return showValidationError(`El título del resultado clave ${krNum} es requerido`);
      if (!kr.description?.trim()) return showValidationError(`La descripción del resultado clave ${krNum} es requerida`);
      if (!kr.targetValue || kr.targetValue <= 0) {
        return showValidationError(`El valor objetivo del resultado clave ${krNum} debe ser mayor a 0`);
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !okr) return;

    setLoading(true);
    try {
      const updatedOKR = {
        ...okr,
        title,
        description,
        ownerId,
        quarter,
        status,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        progress: calculateProgress(),
        keyResults,
      };

      // Actualizar el OKR usando la API real
      const url = createApiUrl(`/okrs/${okr.id}`);
      const response = await apiRequest(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedOKR),
      });

      if (!response.ok) {
        throw new Error('Error al actualizar el OKR');
      }

      toast({
        title: 'OKR actualizado exitosamente',
        description: `El objetivo "${title}" ha sido actualizado`,
      });

      onOKRUpdated();
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating OKR:', error);
      toast({
        title: 'Error al actualizar OKR',
        description: 'Hubo un problema al actualizar el objetivo. Inténtalo nuevamente.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getUnitLabel = (unit: string) => {
    return UNITS.find((u) => u.value === unit)?.label || unit;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#10b981'; // green
      case 'in_progress':
        return '#3b82f6'; // blue
      case 'at_risk':
        return '#f59e0b'; // amber
      case 'not_started':
        return '#6b7280'; // gray
      default:
        return '#6b7280';
    }
  };

  if (!okr) return null;

  return (
    <Modal visible={open} animationType="slide" onRequestClose={() => onOpenChange(false)}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Ionicons name="create-outline" size={24} color="#3b82f6" />
            <Text style={styles.title}>Editar OKR</Text>
          </View>
          <TouchableOpacity onPress={() => onOpenChange(false)} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        <Text style={styles.description}>
          Modifica el objetivo y resultados clave para {projectName}
        </Text>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            {/* Información básica del objetivo */}
            <View style={styles.section}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Título del Objetivo *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ej: Lanzar versión beta funcional"
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Descripción *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe el objetivo de manera clara y específica..."
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, styles.thirdWidth]}>
                  <Text style={styles.label}>Responsable *</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={ownerId}
                      onValueChange={setOwnerId}
                      style={styles.picker}
                    >
                      <Picker.Item label="Seleccionar responsable" value="" />
                      {members.map((member) => (
                        <Picker.Item key={member.id} label={member.name} value={member.id} />
                      ))}
                    </Picker>
                  </View>
                </View>

                <View style={[styles.inputGroup, styles.thirdWidth]}>
                  <Text style={styles.label}>Trimestre *</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={quarter}
                      onValueChange={setQuarter}
                      style={styles.picker}
                    >
                      <Picker.Item label="Seleccionar trimestre" value="" />
                      {QUARTERS.map((q) => (
                        <Picker.Item key={q} label={q} value={q} />
                      ))}
                    </Picker>
                  </View>
                </View>

                <View style={[styles.inputGroup, styles.thirdWidth]}>
                  <Text style={styles.label}>Estado *</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={status}
                      onValueChange={(value: any) => setStatus(value)}
                      style={styles.picker}
                    >
                      <Picker.Item label="Seleccionar estado" value="" />
                      {STATUS_OPTIONS.map((option) => (
                        <Picker.Item key={option.value} label={option.label} value={option.value} />
                      ))}
                    </Picker>
                  </View>
                </View>
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Fecha de Inicio *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="YYYY-MM-DD"
                    value={startDate}
                    onChangeText={setStartDate}
                  />
                </View>

                <View style={[styles.inputGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Fecha de Fin *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="YYYY-MM-DD"
                    value={endDate}
                    onChangeText={setEndDate}
                  />
                </View>
              </View>

              <View style={styles.progressBadge}>
                <Text style={styles.progressBadgeText}>
                  Progreso calculado: {calculateProgress()}%
                </Text>
              </View>
            </View>

            {/* Resultados Clave */}
            <View style={styles.section}>
              <View style={styles.keyResultsHeader}>
                <View>
                  <Text style={styles.sectionTitle}>Resultados Clave *</Text>
                  <Text style={styles.sectionDescription}>
                    Modifica los resultados medibles que determinarán el éxito de tu objetivo
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.addButton, keyResults.length >= 5 && styles.disabledButton]}
                  onPress={handleAddKeyResult}
                  disabled={keyResults.length >= 5}
                >
                  <Ionicons name="add" size={16} color={keyResults.length >= 5 ? "#9ca3af" : "#3b82f6"} />
                  <Text style={[styles.addButtonText, keyResults.length >= 5 && styles.disabledText]}>
                    Agregar
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.keyResultsList}>
                {keyResults.map((kr, index) => (
                  <View key={kr.id} style={styles.keyResultCard}>
                    <View style={styles.keyResultHeader}>
                      <Text style={styles.keyResultTitle}>Resultado Clave {index + 1}</Text>
                      {keyResults.length > 1 && (
                        <TouchableOpacity onPress={() => handleRemoveKeyResult(index)}>
                          <Ionicons name="close" size={20} color="#ef4444" />
                        </TouchableOpacity>
                      )}
                    </View>

                    <View style={styles.keyResultContent}>
                      <View style={styles.inputGroup}>
                        <Text style={styles.label}>Título *</Text>
                        <TextInput
                          style={styles.input}
                          placeholder="Ej: Completar 80% de las user stories del MVP"
                          value={kr.title}
                          onChangeText={(value) => handleKeyResultChange(index, 'title', value)}
                        />
                      </View>

                      <View style={styles.inputGroup}>
                        <Text style={styles.label}>Descripción *</Text>
                        <TextInput
                          style={[styles.input, styles.textArea]}
                          placeholder="Describe cómo se medirá este resultado..."
                          value={kr.description}
                          onChangeText={(value) => handleKeyResultChange(index, 'description', value)}
                          multiline
                          numberOfLines={2}
                        />
                      </View>

                      <View style={styles.keyResultRow}>
                        <View style={[styles.inputGroup, styles.quarterWidth]}>
                          <Text style={styles.label}>Unidad *</Text>
                          <View style={styles.pickerContainer}>
                            <Picker
                              selectedValue={kr.unit}
                              onValueChange={(value) => handleKeyResultChange(index, 'unit', value)}
                              style={styles.picker}
                            >
                              {UNITS.map((unit) => (
                                <Picker.Item key={unit.value} label={unit.label} value={unit.value} />
                              ))}
                            </Picker>
                          </View>
                        </View>

                        <View style={[styles.inputGroup, styles.quarterWidth]}>
                          <Text style={styles.label}>Objetivo *</Text>
                          <TextInput
                            style={styles.input}
                            value={kr.targetValue.toString()}
                            onChangeText={(value) => handleKeyResultChange(index, 'targetValue', Number(value))}
                            keyboardType="numeric"
                          />
                        </View>

                        <View style={[styles.inputGroup, styles.quarterWidth]}>
                          <Text style={styles.label}>Actual</Text>
                          <TextInput
                            style={styles.input}
                            value={kr.currentValue.toString()}
                            onChangeText={(value) => handleKeyResultChange(index, 'currentValue', Number(value))}
                            keyboardType="numeric"
                          />
                        </View>

                        <View style={[styles.inputGroup, styles.quarterWidth]}>
                          <Text style={styles.label}>Estado</Text>
                          <View style={styles.pickerContainer}>
                            <Picker
                              selectedValue={kr.status}
                              onValueChange={(value: any) => handleKeyResultChange(index, 'status', value)}
                              style={styles.picker}
                            >
                              {STATUS_OPTIONS.map((option) => (
                                <Picker.Item key={option.value} label={option.label} value={option.value} />
                              ))}
                            </Picker>
                          </View>
                        </View>
                      </View>

                      <View style={styles.keyResultBadges}>
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>
                            Meta: {kr.targetValue} {getUnitLabel(kr.unit)}
                          </Text>
                        </View>
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>
                            Actual: {kr.currentValue} {getUnitLabel(kr.unit)}
                          </Text>
                        </View>
                        <View style={[styles.badge, { backgroundColor: getStatusColor(kr.status) }]}>
                          <Text style={styles.badgeText}>
                            {STATUS_OPTIONS.find((s) => s.value === kr.status)?.label}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => onOpenChange(false)}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton, loading && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={[styles.primaryButtonText, loading && styles.disabledText]}>
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </Text>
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
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  thirdWidth: {
    width: '31%',
  },
  quarterWidth: {
    width: '23%',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  picker: {
    height: 50,
  },
  progressBadge: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  progressBadgeText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  keyResultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  disabledButton: {
    backgroundColor: '#f3f4f6',
  },
  disabledText: {
    color: '#9ca3af',
  },
  keyResultsList: {
    gap: 16,
  },
  keyResultCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  keyResultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  keyResultTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  keyResultContent: {
    gap: 12,
  },
  keyResultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  keyResultBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    color: '#374151',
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
  },
});