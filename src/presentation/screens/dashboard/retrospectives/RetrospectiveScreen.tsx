import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { createApiUrl } from '../../../../infrastructure/services/api-config';
import { RootStackParamList } from '../../../navigation/AppNavigator';

type RetrospectiveScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Retrospective'>;
type RetrospectiveScreenRouteProp = RouteProp<RootStackParamList, 'Retrospective'>;

interface Retrospective {
  id: string;
  sprintId: string;
  sprintName: string;
  projectId: string;
  facilitator: string;
  date: string;
  whatWentWell: string[];
  whatToImprove: string[];
  actionItems: ActionItem[];
  teamMood: 'great' | 'good' | 'okay' | 'bad';
  createdAt: string;
}

interface ActionItem {
  id: string;
  description: string;
  assignee: string;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed';
}

const RetrospectiveScreen: React.FC = () => {
  const navigation = useNavigation<RetrospectiveScreenNavigationProp>();
  const route = useRoute<RetrospectiveScreenRouteProp>();
  const { sprintId } = route.params || {};
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [retrospectives, setRetrospectives] = useState<Retrospective[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedRetrospective, setSelectedRetrospective] = useState<Retrospective | null>(null);

  // Form state
  const [sprintName, setSprintName] = useState('');
  const [whatWentWell, setWhatWentWell] = useState<string[]>(['']);
  const [whatToImprove, setWhatToImprove] = useState<string[]>(['']);
  const [actionItems, setActionItems] = useState<Partial<ActionItem>[]>([
    { description: '', assignee: '', status: 'pending' },
  ]);
  const [teamMood, setTeamMood] = useState<'great' | 'good' | 'okay' | 'bad'>('good');

  useEffect(() => {
    loadRetrospectives();
  }, []);

  const loadRetrospectives = async () => {
    setLoading(true);
    try {
      // Load retrospectives from database
      const url = sprintId
        ? createApiUrl(`/retrospectives?sprintId=${sprintId}&_sort=createdAt&_order=desc`)
        : createApiUrl('/retrospectives?_sort=createdAt&_order=desc');
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setRetrospectives(data);
      }
    } catch (error) {
      console.error('Error loading retrospectives:', error);
      Alert.alert('Error', 'No se pudieron cargar las retrospectivas');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRetrospective = async () => {
    if (!sprintName.trim()) {
      Alert.alert('Error', 'Por favor ingresa el nombre del sprint');
      return;
    }

    const filteredWentWell = whatWentWell.filter((item) => item.trim() !== '');
    const filteredToImprove = whatToImprove.filter((item) => item.trim() !== '');
    const filteredActionItems = actionItems.filter(
      (item) => item.description && item.description.trim() !== ''
    );

    if (filteredWentWell.length === 0 && filteredToImprove.length === 0) {
      Alert.alert('Error', 'Por favor completa al menos un campo de retrospectiva');
      return;
    }

    setLoading(true);
    try {
      const newRetrospective: Omit<Retrospective, 'id'> = {
        sprintId: sprintId || `sprint-${Date.now()}`,
        sprintName: sprintName.trim(),
        projectId: 'project-1', // Would come from context
        facilitator: user?.id || 'user-1',
        date: new Date().toISOString(),
        whatWentWell: filteredWentWell,
        whatToImprove: filteredToImprove,
        actionItems: filteredActionItems.map((item, index) => ({
          id: `action-${Date.now()}-${index}`,
          description: item.description || '',
          assignee: item.assignee || user?.id || '',
          dueDate: item.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
        })),
        teamMood,
        createdAt: new Date().toISOString(),
      };

      const response = await fetch(createApiUrl('/retrospectives'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRetrospective),
      });

      if (response.ok) {
        Alert.alert('Éxito', 'Retrospectiva creada exitosamente');
        setShowCreateForm(false);
        resetForm();
        loadRetrospectives();
      } else {
        throw new Error('Failed to create retrospective');
      }
    } catch (error) {
      console.error('Error creating retrospective:', error);
      Alert.alert('Error', 'No se pudo crear la retrospectiva');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSprintName('');
    setWhatWentWell(['']);
    setWhatToImprove(['']);
    setActionItems([{ description: '', assignee: '', status: 'pending' }]);
    setTeamMood('good');
  };

  const addWentWell = () => setWhatWentWell([...whatWentWell, '']);
  const addToImprove = () => setWhatToImprove([...whatToImprove, '']);
  const addActionItem = () =>
    setActionItems([...actionItems, { description: '', assignee: '', status: 'pending' }]);

  const removeWentWell = (index: number) => {
    const newItems = whatWentWell.filter((_, i) => i !== index);
    setWhatWentWell(newItems.length > 0 ? newItems : ['']);
  };

  const removeToImprove = (index: number) => {
    const newItems = whatToImprove.filter((_, i) => i !== index);
    setWhatToImprove(newItems.length > 0 ? newItems : ['']);
  };

  const removeActionItem = (index: number) => {
    const newItems = actionItems.filter((_, i) => i !== index);
    setActionItems(newItems.length > 0 ? newItems : [{ description: '', assignee: '', status: 'pending' }]);
  };

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'great':
        return 'happy-outline';
      case 'good':
        return 'happy-outline';
      case 'okay':
        return 'sad-outline';
      case 'bad':
        return 'sad-outline';
      default:
        return 'happy-outline';
    }
  };

  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'great':
        return '#10b981';
      case 'good':
        return '#3b82f6';
      case 'okay':
        return '#f59e0b';
      case 'bad':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  if (loading && retrospectives.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Cargando retrospectivas...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Retrospectivas</Text>
          <Text style={styles.headerSubtitle}>
            Registra aprendizajes y mejoras del equipo después de cada sprint
          </Text>
        </View>

        {/* Create Button */}
        {!showCreateForm && (
          <Button style={styles.createButton} onPress={() => setShowCreateForm(true)}>
            <Ionicons name="add-circle-outline" size={20} color="#ffffff" />
            <Text style={styles.createButtonText}>Nueva Retrospectiva</Text>
          </Button>
        )}

        {/* Create Form */}
        {showCreateForm && (
          <Card style={styles.formCard}>
            <CardHeader>
              <CardTitle>Crear Retrospectiva</CardTitle>
            </CardHeader>
            <CardContent style={styles.formContent}>
              {/* Sprint Name */}
              <View style={styles.inputGroup}>
                <Label>Nombre del Sprint</Label>
                <Input
                  value={sprintName}
                  onChangeText={setSprintName}
                  placeholder="Sprint 1 - Feature Development"
                />
              </View>

              {/* Team Mood */}
              <View style={styles.inputGroup}>
                <Label>Estado de Ánimo del Equipo</Label>
                <View style={styles.moodSelector}>
                  {(['great', 'good', 'okay', 'bad'] as const).map((mood) => {
                    const isSelected = teamMood === mood;
                    const moodColor = getMoodColor(mood);
                    return (
                      <TouchableOpacity
                        key={mood}
                        style={[
                          styles.moodButton,
                          isSelected && [styles.moodButtonActive, { borderColor: moodColor, backgroundColor: `${moodColor}15` }]
                        ]}
                        onPress={() => setTeamMood(mood)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.moodIconContainer, isSelected && { backgroundColor: moodColor }]}>
                          <Ionicons
                            name={getMoodIcon(mood)}
                            size={32}
                            color={isSelected ? '#FFF' : '#9ca3af'}
                          />
                        </View>
                        <Text
                          style={[
                            styles.moodButtonText,
                            isSelected && { color: moodColor, fontWeight: '700' },
                          ]}
                        >
                          {mood === 'great'
                            ? 'Excelente'
                            : mood === 'good'
                            ? 'Bien'
                            : mood === 'okay'
                            ? 'Regular'
                            : 'Mal'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* What Went Well */}
              <View style={styles.inputGroup}>
                <View style={styles.sectionHeader}>
                  <Label>¿Qué salió bien?</Label>
                  <TouchableOpacity onPress={addWentWell}>
                    <Ionicons name="add-circle-outline" size={20} color="#3b82f6" />
                  </TouchableOpacity>
                </View>
                {whatWentWell.map((item, index) => (
                  <View key={index} style={styles.listItem}>
                    <TextInput
                      value={item}
                      onChangeText={(text) => {
                        const newItems = [...whatWentWell];
                        newItems[index] = text;
                        setWhatWentWell(newItems);
                      }}
                      placeholder="Ej: Buena comunicación del equipo"
                      style={styles.listInput}
                      multiline
                    />
                    {whatWentWell.length > 1 && (
                      <TouchableOpacity onPress={() => removeWentWell(index)}>
                        <Ionicons name="close-circle" size={20} color="#ef4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>

              {/* What To Improve */}
              <View style={styles.inputGroup}>
                <View style={styles.sectionHeader}>
                  <Label>¿Qué podemos mejorar?</Label>
                  <TouchableOpacity onPress={addToImprove}>
                    <Ionicons name="add-circle-outline" size={20} color="#3b82f6" />
                  </TouchableOpacity>
                </View>
                {whatToImprove.map((item, index) => (
                  <View key={index} style={styles.listItem}>
                    <TextInput
                      value={item}
                      onChangeText={(text) => {
                        const newItems = [...whatToImprove];
                        newItems[index] = text;
                        setWhatToImprove(newItems);
                      }}
                      placeholder="Ej: Mejorar estimaciones de tiempo"
                      style={styles.listInput}
                      multiline
                    />
                    {whatToImprove.length > 1 && (
                      <TouchableOpacity onPress={() => removeToImprove(index)}>
                        <Ionicons name="close-circle" size={20} color="#ef4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>

              {/* Action Items */}
              <View style={styles.inputGroup}>
                <View style={styles.sectionHeader}>
                  <Label>Acciones a tomar</Label>
                  <TouchableOpacity onPress={addActionItem}>
                    <Ionicons name="add-circle-outline" size={20} color="#3b82f6" />
                  </TouchableOpacity>
                </View>
                {actionItems.map((item, index) => (
                  <View key={index} style={styles.actionItem}>
                    <TextInput
                      value={item.description}
                      onChangeText={(text) => {
                        const newItems = [...actionItems];
                        newItems[index] = { ...newItems[index], description: text };
                        setActionItems(newItems);
                      }}
                      placeholder="Descripción de la acción"
                      style={styles.actionInput}
                      multiline
                    />
                    {actionItems.length > 1 && (
                      <TouchableOpacity onPress={() => removeActionItem(index)}>
                        <Ionicons name="close-circle" size={20} color="#ef4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>

              {/* Buttons */}
              <View style={styles.formButtons}>
                <Button
                  variant="outline"
                  onPress={() => {
                    setShowCreateForm(false);
                    resetForm();
                  }}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </Button>
                <Button onPress={handleCreateRetrospective} disabled={loading}>
                  {loading ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.saveButtonText}>Guardar</Text>
                  )}
                </Button>
              </View>
            </CardContent>
          </Card>
        )}

        {/* Retrospectives List */}
        {!showCreateForm && retrospectives.length === 0 && (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyContent}>
              <Ionicons name="document-text-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyTitle}>No hay retrospectivas</Text>
              <Text style={styles.emptySubtitle}>
                Crea tu primera retrospectiva para documentar aprendizajes del equipo
              </Text>
            </View>
          </Card>
        )}

        {!showCreateForm &&
          retrospectives.map((retro) => (
            <Card key={retro.id} style={styles.retroCard}>
              <TouchableOpacity onPress={() => setSelectedRetrospective(retro)}>
                <CardHeader>
                  <View style={styles.retroHeader}>
                    <View style={styles.retroTitleContainer}>
                      <Text style={styles.retroTitle}>{retro.sprintName}</Text>
                      <Text style={styles.retroDate}>
                        {new Date(retro.date).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </Text>
                    </View>
                    <View style={styles.retroMood}>
                      <Ionicons
                        name={getMoodIcon(retro.teamMood)}
                        size={24}
                        color={getMoodColor(retro.teamMood)}
                      />
                    </View>
                  </View>
                </CardHeader>
                <CardContent>
                  <View style={styles.retroSection}>
                    <View style={styles.retroSectionHeader}>
                      <Ionicons name="checkmark-circle" size={16} color="#10b981" />
                      <Text style={styles.retroSectionTitle}>Qué salió bien ({retro.whatWentWell.length})</Text>
                    </View>
                    {retro.whatWentWell.slice(0, 2).map((item, index) => (
                      <Text key={index} style={styles.retroItem}>
                        • {item}
                      </Text>
                    ))}
                    {retro.whatWentWell.length > 2 && (
                      <Text style={styles.moreItems}>+{retro.whatWentWell.length - 2} más</Text>
                    )}
                  </View>

                  <View style={styles.retroSection}>
                    <View style={styles.retroSectionHeader}>
                      <Ionicons name="construct" size={16} color="#f59e0b" />
                      <Text style={styles.retroSectionTitle}>A mejorar ({retro.whatToImprove.length})</Text>
                    </View>
                    {retro.whatToImprove.slice(0, 2).map((item, index) => (
                      <Text key={index} style={styles.retroItem}>
                        • {item}
                      </Text>
                    ))}
                    {retro.whatToImprove.length > 2 && (
                      <Text style={styles.moreItems}>+{retro.whatToImprove.length - 2} más</Text>
                    )}
                  </View>

                  {retro.actionItems.length > 0 && (
                    <View style={styles.actionItemsSection}>
                      <View style={styles.retroSectionHeader}>
                        <Ionicons name="list" size={16} color="#3b82f6" />
                        <Text style={styles.retroSectionTitle}>
                          Acciones ({retro.actionItems.length})
                        </Text>
                      </View>
                      {retro.actionItems.slice(0, 2).map((action, index) => (
                        <View key={index} style={styles.actionItemRow}>
                          <Badge
                            variant={
                              action.status === 'completed'
                                ? 'default'
                                : action.status === 'in_progress'
                                ? 'secondary'
                                : 'outline'
                            }
                          >
                            {action.status === 'completed'
                              ? 'Completado'
                              : action.status === 'in_progress'
                              ? 'En progreso'
                              : 'Pendiente'}
                          </Badge>
                          <Text style={styles.actionItemText} numberOfLines={1}>
                            {action.description}
                          </Text>
                        </View>
                      ))}
                      {retro.actionItems.length > 2 && (
                        <Text style={styles.moreItems}>+{retro.actionItems.length - 2} más</Text>
                      )}
                    </View>
                  )}
                </CardContent>
              </TouchableOpacity>
            </Card>
          ))}
      </ScrollView>
    </SafeAreaView>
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
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
    backgroundColor: '#3b82f6',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  formCard: {
    marginBottom: 16,
  },
  formContent: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  listInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 44,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  actionInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 44,
  },
  moodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  moodButton: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    gap: 12,
  },
  moodButtonActive: {
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  moodIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moodButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
  },
  formButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#6b7280',
  },
  saveButtonText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '500',
  },
  emptyCard: {
    marginTop: 24,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  retroCard: {
    marginBottom: 16,
  },
  retroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  retroTitleContainer: {
    flex: 1,
  },
  retroTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  retroDate: {
    fontSize: 13,
    color: '#6b7280',
  },
  retroMood: {
    marginLeft: 12,
  },
  retroSection: {
    marginBottom: 16,
  },
  retroSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  retroSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  retroItem: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
    lineHeight: 20,
  },
  moreItems: {
    fontSize: 13,
    color: '#3b82f6',
    marginTop: 4,
  },
  actionItemsSection: {
    marginTop: 8,
  },
  actionItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  actionItemText: {
    flex: 1,
    fontSize: 13,
    color: '#6b7280',
  },
});

export default RetrospectiveScreen;
