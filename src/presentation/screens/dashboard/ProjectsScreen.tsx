import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../providers/AuthProvider';
import { createApiUrl } from '../../../infrastructure/services/api-config';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { RootStackParamList } from '../../navigation/AppNavigator';

type ProjectsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'on_hold';
  createdAt: string;
  updatedAt: string;
  members: string[];
  ownerId: string;
}

const ProjectsScreen: React.FC = () => {
  const navigation = useNavigation<ProjectsScreenNavigationProp>();
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'on_hold'>('all');

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(createApiUrl('/projects'));
      if (response.ok) {
        const projectsData = await response.json();
        setProjects(projectsData);
      } else {
        Alert.alert('Error', 'No se pudieron cargar los proyectos');
      }
    } catch (error) {
      console.error('Error loading projects:', error);
      Alert.alert('Error', 'Error al cargar los proyectos');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProjects = projects.filter(project => {
    if (filter === 'all') return true;
    return project.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#10b981';
      case 'completed':
        return '#3b82f6';
      case 'on_hold':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Activo';
      case 'completed':
        return 'Completado';
      case 'on_hold':
        return 'En Espera';
      default:
        return status;
    }
  };

  const handleProjectPress = (project: Project) => {
    // Navigate to project details/tasks
    // For now, we'll navigate to Home which shows the dashboard
    navigation.navigate('Home');
  };

  const handleCreateProject = () => {
    navigation.navigate('CreateProject');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Cargando proyectos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Moderno */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconContainer}>
              <Ionicons name="briefcase" size={28} color="#6366F1" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Proyectos</Text>
              <Text style={styles.headerSubtitle}>{filteredProjects.length} proyecto{filteredProjects.length !== 1 ? 's' : ''}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={handleCreateProject} style={styles.createFab}>
            <Ionicons name="add" size={28} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters Mejorados */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
          {[
            { key: 'all', label: 'Todos', icon: 'apps' },
            { key: 'active', label: 'Activos', icon: 'play-circle' },
            { key: 'completed', label: 'Completados', icon: 'checkmark-circle' },
            { key: 'on_hold', label: 'En Espera', icon: 'pause-circle' },
          ].map((filterOption: any) => (
            <TouchableOpacity
              key={filterOption.key}
              style={[
                styles.filterChip,
                filter === filterOption.key && styles.filterChipActive
              ]}
              onPress={() => setFilter(filterOption.key as any)}
            >
              <Ionicons 
                name={filterOption.icon} 
                size={18} 
                color={filter === filterOption.key ? '#6366F1' : '#64748B'} 
              />
              <Text style={[
                styles.filterChipText,
                filter === filterOption.key && styles.filterChipTextActive
              ]}>
                {filterOption.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Projects List */}
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredProjects.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="folder-open-outline" size={72} color="#CBD5E1" />
            </View>
            <Text style={styles.emptyTitle}>
              {filter === 'all' ? 'No tienes proyectos' : `No hay proyectos ${filter === 'active' ? 'activos' : filter === 'completed' ? 'completados' : 'en espera'}`}
            </Text>
            <Text style={styles.emptyDescription}>
              {filter === 'all' ? 'Crea tu primer proyecto para comenzar' : 'Cambia el filtro para ver otros proyectos'}
            </Text>
            {filter === 'all' && (
              <TouchableOpacity onPress={handleCreateProject} style={styles.emptyButton}>
                <Ionicons name="add-circle" size={20} color="#ffffff" />
                <Text style={styles.emptyButtonText}>Crear Proyecto</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.projectsGrid}>
            {filteredProjects.map((project, index) => (
              <TouchableOpacity
                key={project.id}
                style={styles.projectCard}
                onPress={() => handleProjectPress(project)}
              >
                <View style={styles.projectCardHeader}>
                  <View style={[styles.projectAvatar, { backgroundColor: index % 3 === 0 ? '#EEF2FF' : index % 3 === 1 ? '#FEE2E2' : '#FEF3C7' }]}>
                    <Ionicons 
                      name="folder" 
                      size={32} 
                      color={index % 3 === 0 ? '#6366F1' : index % 3 === 1 ? '#EF4444' : '#F59E0B'}
                    />
                  </View>
                  <View style={[
                    styles.statusDot,
                    { backgroundColor: project.status === 'active' ? '#10B981' : project.status === 'completed' ? '#3B82F6' : '#F59E0B' }
                  ]} />
                </View>

                <Text style={styles.projectName} numberOfLines={1}>{project.name}</Text>
                <Text style={styles.projectDescription} numberOfLines={2}>
                  {project.description || 'Sin descripción'}
                </Text>

                <View style={styles.projectFooter}>
                  <View style={[
                    styles.statusBadge,
                    { 
                      backgroundColor: project.status === 'active' ? '#DCFCE7' : 
                                      project.status === 'completed' ? '#DBEAFE' : '#FEF3C7'
                    }
                  ]}>
                    <Text style={[
                      styles.statusText,
                      {
                        color: project.status === 'active' ? '#059669' : 
                              project.status === 'completed' ? '#2563EB' : '#D97706'
                      }
                    ]}>
                      {getStatusLabel(project.status)}
                    </Text>
                  </View>

                  <View style={styles.projectMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="people" size={14} color="#64748B" />
                      <Text style={styles.metaText}>{project.members?.length || 0}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 12,
  },
  header: {
    backgroundColor: '#ffffff',
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  createFab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  filtersContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    marginBottom: 8,
  },
  filtersScroll: {
    paddingHorizontal: 20,
    gap: 10,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#EEF2FF',
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  filterChipTextActive: {
    color: '#6366F1',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#475569',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 15,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 40,
  },
  emptyButton: {
    backgroundColor: '#6366F1',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  emptyButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  projectsGrid: {
    gap: 16,
  },
  projectCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  projectCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  projectAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  projectName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
  },
  projectDescription: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 16,
  },
  projectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  projectMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
});

export default ProjectsScreen;