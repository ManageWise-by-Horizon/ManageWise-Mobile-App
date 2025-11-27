import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createApiUrl } from '../../../../infrastructure/services/api-config';

interface Epic {
  id: string;
  name: string;
  description: string;
  projectId: string;
  color: string;
  userStories: string[];
  status: 'active' | 'completed' | 'archived';
  createdAt: string;
  updatedAt: string;
}

interface UserStory {
  id: string;
  title: string;
  epicId?: string;
  status: string;
}

const EPIC_COLORS = [
  { value: '#6366F1', label: 'Morado', icon: 'planet' },
  { value: '#10B981', label: 'Verde', icon: 'leaf' },
  { value: '#F59E0B', label: 'Naranja', icon: 'sunny' },
  { value: '#EF4444', label: 'Rojo', icon: 'flame' },
  { value: '#06B6D4', label: 'Azul', icon: 'water' },
  { value: '#8B5CF6', label: 'Violeta', icon: 'sparkles' },
  { value: '#EC4899', label: 'Rosa', icon: 'heart' },
  { value: '#14B8A6', label: 'Turquesa', icon: 'color-palette' },
];

export default function EpicsScreen() {
  const [epics, setEpics] = useState<Epic[]>([]);
  const [userStories, setUserStories] = useState<UserStory[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedEpic, setSelectedEpic] = useState<Epic | null>(null);
  const [expandedEpic, setExpandedEpic] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formColor, setFormColor] = useState(EPIC_COLORS[0].value);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [epicsResponse, storiesResponse] = await Promise.all([
        fetch(createApiUrl('/epics')),
        fetch(createApiUrl('/userStories')),
      ]);
      const epicsData = await epicsResponse.json();
      const storiesData = await storiesResponse.json();
      setEpics(epicsData);
      setUserStories(storiesData);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar las épicas');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEpic = async () => {
    if (!formName.trim()) {
      Alert.alert('Error', 'El nombre de la épica es requerido');
      return;
    }

    try {
      if (selectedEpic) {
        // Editar
        const response = await fetch(createApiUrl(`/epics/${selectedEpic.id}`), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...selectedEpic,
            name: formName,
            description: formDescription,
            color: formColor,
            updatedAt: new Date().toISOString(),
          }),
        });
        if (response.ok) {
          await loadData();
          setShowModal(false);
          resetForm();
        }
      } else {
        // Crear
        const newEpic: Epic = {
          id: `epic-${Date.now()}`,
          name: formName,
          description: formDescription,
          projectId: 'project-1',
          color: formColor,
          userStories: [],
          status: 'active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const response = await fetch(createApiUrl('/epics'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newEpic),
        });
        if (response.ok) {
          await loadData();
          setShowModal(false);
          resetForm();
        }
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la épica');
    }
  };

  const handleDeleteEpic = (epic: Epic) => {
    Alert.alert(
      '¿Eliminar Épica?',
      `Se eliminará "${epic.name}" y se desvincularán las user stories asociadas.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await fetch(createApiUrl(`/epics/${epic.id}`), { method: 'DELETE' });
              await loadData();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la épica');
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormColor(EPIC_COLORS[0].value);
    setSelectedEpic(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (epic: Epic) => {
    setSelectedEpic(epic);
    setFormName(epic.name);
    setFormDescription(epic.description);
    setFormColor(epic.color);
    setShowModal(true);
  };

  const getEpicUserStories = (epicId: string) => {
    return userStories.filter(story => story.epicId === epicId);
  };

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { label: string; color: string; bg: string }> = {
      completed: { label: 'Hecho', color: '#10B981', bg: '#D1FAE5' },
      in_progress: { label: 'En progreso', color: '#3B82F6', bg: '#DBEAFE' },
      todo: { label: 'Por hacer', color: '#64748B', bg: '#F1F5F9' },
      testing: { label: 'Probando', color: '#F59E0B', bg: '#FEF3C7' },
    };
    return configs[status] || configs.todo;
  };

  const renderEpicCard = (epic: Epic) => {
    const epicStories = getEpicUserStories(epic.id);
    const isExpanded = expandedEpic === epic.id;
    const completedStories = epicStories.filter(s => s.status === 'completed').length;
    const progress = epicStories.length > 0 ? (completedStories / epicStories.length) * 100 : 0;

    return (
      <View key={epic.id} style={styles.epicCard}>
        {/* Header del card */}
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <View style={[styles.colorIndicator, { backgroundColor: epic.color }]}>
              <Ionicons name="layers-outline" size={20} color="#FFF" />
            </View>
            <View style={styles.epicTitleContainer}>
              <Text style={styles.epicTitle}>{epic.name}</Text>
              <Text style={styles.storiesCount} numberOfLines={1}>
                {epicStories.length} {epicStories.length === 1 ? 'historia' : 'historias'}
              </Text>
            </View>
          </View>
          <View style={styles.cardActions}>
            <TouchableOpacity onPress={() => openEditModal(epic)} style={styles.actionButton}>
              <Ionicons name="create-outline" size={20} color="#64748B" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDeleteEpic(epic)} style={styles.actionButton}>
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Descripción */}
        {epic.description && (
          <Text style={styles.epicDescription} numberOfLines={2}>
            {epic.description}
          </Text>
        )}

        {/* Barra de progreso */}
        <View style={styles.progressSection}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: epic.color }]} />
          </View>
          <Text style={styles.progressText}>
            {Math.round(progress)}% completado
          </Text>
        </View>

        {/* Toggle para ver user stories */}
        <TouchableOpacity
          style={styles.expandButton}
          onPress={() => setExpandedEpic(isExpanded ? null : epic.id)}
        >
          <Ionicons 
            name={isExpanded ? 'chevron-up' : 'chevron-down'} 
            size={20} 
            color={epic.color} 
          />
          <Text style={[styles.expandText, { color: epic.color }]}>
            {isExpanded ? 'Ocultar historias' : 'Ver historias'}
          </Text>
        </TouchableOpacity>

        {/* User Stories expandidas */}
        {isExpanded && (
          <View style={styles.storiesContainer}>
            {epicStories.length === 0 ? (
              <Text style={styles.noStoriesText}>No hay historias asociadas</Text>
            ) : (
              epicStories.map(story => {
                const badge = getStatusBadge(story.status);
                return (
                  <View key={story.id} style={styles.storyItem}>
                    <Ionicons name="git-commit-outline" size={16} color={epic.color} />
                    <Text style={styles.storyTitle} numberOfLines={1}>
                      {story.title}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.statusText, { color: badge.color }]}>
                        {badge.label}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
      </View>
    );
  };

  if (loading && epics.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#6366F1" style={styles.loader} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header mejorado */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <View style={styles.iconCircle}>
              <Ionicons name="layers" size={32} color="#6366F1" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Épicas</Text>
              <Text style={styles.headerSubtitle}>{epics.length} activas</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={openCreateModal}>
            <Ionicons name="add" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Lista de épicas */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {epics.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="layers-outline" size={80} color="#CBD5E1" />
            </View>
            <Text style={styles.emptyTitle}>No hay épicas</Text>
            <Text style={styles.emptyText}>
              Crea tu primera épica para organizar las user stories de tu proyecto
            </Text>
            <TouchableOpacity style={styles.emptyButton} onPress={openCreateModal}>
              <Ionicons name="add" size={20} color="#FFF" />
              <Text style={styles.emptyButtonText}>Crear Primera Épica</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.epicsGrid}>
            {epics.map(renderEpicCard)}
          </View>
        )}
      </ScrollView>

      {/* Modal mejorado */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header del modal */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedEpic ? 'Editar Épica' : 'Nueva Épica'}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={28} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Nombre */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nombre de la Épica *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formName}
                  onChangeText={setFormName}
                  placeholder="Ej: Autenticación y Seguridad"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              {/* Descripción */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Descripción</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={formDescription}
                  onChangeText={setFormDescription}
                  placeholder="Describe el objetivo de esta épica..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Color picker mejorado */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Color</Text>
                <View style={styles.colorGrid}>
                  {EPIC_COLORS.map(color => (
                    <TouchableOpacity
                      key={color.value}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color.value },
                        formColor === color.value && styles.colorOptionSelected,
                      ]}
                      onPress={() => setFormColor(color.value)}
                    >
                      <Ionicons
                        name={color.icon as any}
                        size={24}
                        color="#FFF"
                      />
                      {formColor === color.value && (
                        <View style={styles.colorCheckmark}>
                          <Ionicons name="checkmark-circle" size={24} color="#FFF" />
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            {/* Footer con botones */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: formColor }]}
                onPress={handleSaveEpic}
              >
                <Ionicons name="checkmark" size={20} color="#FFF" />
                <Text style={styles.saveButtonText}>
                  {selectedEpic ? 'Guardar' : 'Crear'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  scrollView: {
    flex: 1,
  },
  epicsGrid: {
    padding: 20,
    gap: 16,
  },
  epicCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  colorIndicator: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  epicTitleContainer: {
    flex: 1,
  },
  epicTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  storiesCount: {
    fontSize: 13,
    color: '#64748B',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  epicDescription: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 16,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 8,
  },
  expandText: {
    fontSize: 14,
    fontWeight: '600',
  },
  storiesContainer: {
    marginTop: 12,
    gap: 8,
  },
  storyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
  },
  storyTitle: {
    flex: 1,
    fontSize: 14,
    color: '#334155',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  noStoriesText: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 14,
    paddingVertical: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#6366F1',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  modalScroll: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1E293B',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 72,
    height: 72,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  colorOptionSelected: {
    transform: [{ scale: 1.1 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  colorCheckmark: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
});
