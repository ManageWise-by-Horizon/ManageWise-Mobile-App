import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface Project {
  id: string;
  name: string;
  status: string;
  members: string[];
}

interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  totalTasks: number;
  completedTasks: number;
  upcomingMeetings: number;
  tokensUsed: number;
  tokensLimit: number;
}

const HomeScreen = ({ navigation }: any) => {
  const { logout, user } = useAuth();
  const [greeting, setGreeting] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    activeProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    upcomingMeetings: 0,
    tokensUsed: 0,
    tokensLimit: 100,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Generate greeting based on time of day
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Buenos días');
    else if (hour < 18) setGreeting('Buenas tardes');
    else setGreeting('Buenas noches');
  }, []);

  // Mock data fetching - replace with real API calls
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;

      try {
        setIsLoading(true);
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock data - replace with real API calls
        const mockProjects: Project[] = [
          { id: '1', name: 'Mobile App Development', status: 'active', members: [user.id || ''] },
          { id: '2', name: 'Website Redesign', status: 'active', members: [user.id || ''] },
          { id: '3', name: 'API Integration', status: 'review', members: [user.id || ''] },
        ];

        const mockTasks = [
          { id: '1', title: 'Review pull request', project: 'Mobile App', status: 'pending', assignedTo: user.id },
          { id: '2', title: 'Update documentation', project: 'Website', status: 'done', assignedTo: user.id },
          { id: '3', title: 'Client meeting', project: 'API Integration', status: 'pending', assignedTo: user.id },
        ];

        const userProjects = mockProjects.filter(p => p.members.includes(user.id || ''));
        const userTasks = mockTasks.filter(t => t.assignedTo === user.id);

        setProjects(userProjects);
        setStats({
          totalProjects: userProjects.length,
          activeProjects: userProjects.filter(p => p.status === 'active').length,
          totalTasks: userTasks.length,
          completedTasks: userTasks.filter(t => t.status === 'done').length,
          upcomingMeetings: 3, // Mock upcoming meetings
          tokensUsed: user?.subscription?.tokensUsed || 0,
          tokensLimit: user?.subscription?.tokensLimit || 100,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const taskCompletionRate = stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0;
  const tokenUsageRate = stats.tokensLimit > 0 ? (stats.tokensUsed / stats.tokensLimit) * 100 : 0;
  const isPremium = user?.subscription?.plan === 'premium';

  const recentProjects = projects.slice(0, 3).map(project => ({
    id: project.id,
    name: project.name,
    progress: Math.floor(Math.random() * 100), // Mock progress
    status: project.status,
    members: project.members.length,
  }));

  const upcomingTasks = [
    { id: '1', title: 'Review pull request', project: 'Mobile App', dueDate: 'Hoy' },
    { id: '2', title: 'Update documentation', project: 'Website', dueDate: 'Mañana' },
    { id: '3', title: 'Client meeting', project: 'API Integration', dueDate: 'Viernes' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header Mejorado */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.statusDot} />
            </View>
            <View>
              <Text style={styles.greeting}>
                {greeting} 👋
              </Text>
              <Text style={styles.userName}>{user?.name || user?.email || 'Usuario'}</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.notificationButton}>
              <Ionicons name="notifications-outline" size={24} color="#64748B" />
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationCount}>3</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.notificationButton} onPress={() => navigation.navigate('Settings')}>
              <Ionicons name="settings-outline" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeContent}>
            <Text style={styles.welcomeTitle}>Dashboard</Text>
            <Text style={styles.welcomeSubtitle}>Aquí está el resumen de tus proyectos</Text>
          </View>
          <View style={styles.welcomeIcon}>
            <Ionicons name="rocket" size={32} color="#6366F1" />
          </View>
        </View>

        {/* Stats Cards Rediseñadas */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#EEF2FF' }]}>
              <Ionicons name="briefcase" size={28} color="#6366F1" />
            </View>
            <Text style={styles.statValue}>{stats.activeProjects}</Text>
            <Text style={styles.statLabel}>Proyectos</Text>
            <Text style={styles.statSubtext}>activos</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="checkmark-circle" size={28} color="#10B981" />
            </View>
            <Text style={styles.statValue}>{stats.completedTasks}</Text>
            <Text style={styles.statLabel}>Tareas</Text>
            <Text style={styles.statSubtext}>completadas</Text>
            <View style={styles.miniProgressBar}>
              <View style={[styles.miniProgressFill, { width: `${taskCompletionRate}%` }]} />
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="calendar" size={28} color="#F59E0B" />
            </View>
            <Text style={styles.statValue}>{stats.upcomingMeetings}</Text>
            <Text style={styles.statLabel}>Reuniones</Text>
            <Text style={styles.statSubtext}>próximas</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#F3E8FF' }]}>
              <Ionicons name="sparkles" size={28} color="#8B5CF6" />
            </View>
            <Text style={styles.statValue}>
              {isPremium ? '∞' : `${stats.tokensUsed}`}
            </Text>
            <Text style={styles.statLabel}>Tokens IA</Text>
            <Text style={styles.statSubtext}>{isPremium ? 'ilimitados' : `de ${stats.tokensLimit}`}</Text>
            {!isPremium && (
              <View style={styles.miniProgressBar}>
                <View style={[styles.miniProgressFill, { width: `${tokenUsageRate}%`, backgroundColor: '#8B5CF6' }]} />
              </View>
            )}
          </View>
        </View>

        {/* Recent Projects Rediseñado */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Proyectos Recientes</Text>
              <Text style={styles.sectionSubtitle}>Tus últimos proyectos activos</Text>
            </View>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => navigation.navigate('Projects')}
            >
              <Text style={styles.viewAllText}>Ver todos</Text>
              <Ionicons name="chevron-forward" size={16} color="#6366F1" />
            </TouchableOpacity>
          </View>

          {projects.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="folder-open-outline" size={64} color="#CBD5E1" />
              </View>
              <Text style={styles.emptyTitle}>No tienes proyectos aún</Text>
              <Text style={styles.emptyDescription}>Comienza creando tu primer proyecto</Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => navigation.navigate('Projects')}
              >
                <Ionicons name="add" size={20} color="#ffffff" />
                <Text style={styles.emptyButtonText}>Crear Proyecto</Text>
              </TouchableOpacity>
            </View>
          ) : (
            recentProjects.map((project, index) => (
              <View key={project.id} style={[styles.projectCard, index > 0 && { marginTop: 12 }]}>
                <View style={styles.projectCardLeft}>
                  <View style={[styles.projectAvatar, { backgroundColor: index === 0 ? '#EEF2FF' : index === 1 ? '#FEE2E2' : '#FEF3C7' }]}>
                    <Ionicons 
                      name="folder" 
                      size={24} 
                      color={index === 0 ? '#6366F1' : index === 1 ? '#EF4444' : '#F59E0B'} 
                    />
                  </View>
                  <View style={styles.projectDetails}>
                    <Text style={styles.projectName}>{project.name}</Text>
                    <View style={styles.projectMeta}>
                      <View style={[styles.statusBadge, { backgroundColor: project.status === 'active' ? '#DCFCE7' : '#F3F4F6' }]}>
                        <View style={[styles.statusDot, { backgroundColor: project.status === 'active' ? '#10B981' : '#6B7280' }]} />
                        <Text style={[styles.statusText, { color: project.status === 'active' ? '#059669' : '#4B5563' }]}>
                          {project.status === 'active' ? 'Activo' : 'En Revisión'}
                        </Text>
                      </View>
                      <View style={styles.membersIndicator}>
                        <Ionicons name="people" size={14} color="#64748B" />
                        <Text style={styles.membersText}>{project.members}</Text>
                      </View>
                    </View>
                  </View>
                </View>
                <TouchableOpacity style={styles.projectArrow}>
                  <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Quick Actions Rediseñadas */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('Projects')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#EEF2FF' }]}>
                <Ionicons name="add-circle" size={32} color="#6366F1" />
              </View>
              <Text style={styles.actionTitle}>Crear Proyecto</Text>
              <Text style={styles.actionSubtitle}>Nuevo proyecto</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => Alert.alert('Próximamente', 'Función próximamente disponible')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#F3E8FF' }]}>
                <Ionicons name="sparkles" size={32} color="#8B5CF6" />
              </View>
              <Text style={styles.actionTitle}>IA Generativa</Text>
              <Text style={styles.actionSubtitle}>Crear con IA</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => Alert.alert('Próximamente', 'Función próximamente disponible')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="list" size={32} color="#F59E0B" />
              </View>
              <Text style={styles.actionTitle}>Backlogs</Text>
              <Text style={styles.actionSubtitle}>Ver tareas</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => Alert.alert('Próximamente', 'Función próximamente disponible')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#DBEAFE' }]}>
                <Ionicons name="calendar" size={32} color="#3B82F6" />
              </View>
              <Text style={styles.actionTitle}>Calendario</Text>
              <Text style={styles.actionSubtitle}>Ver eventos</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Upgrade Banner for Free Users */}
        {!isPremium && tokenUsageRate > 70 && (
          <View style={styles.upgradeBanner}>
            <View style={styles.upgradeIconCircle}>
              <Ionicons name="rocket" size={28} color="#8B5CF6" />
            </View>
            <View style={styles.upgradeTextContainer}>
              <Text style={styles.upgradeTitle}>Estás cerca del límite de tokens</Text>
              <Text style={styles.upgradeDescription}>
                Actualiza a Premium para tokens ilimitados
              </Text>
            </View>
            <TouchableOpacity style={styles.upgradeBtn}>
              <Text style={styles.upgradeBtnText}>Premium</Text>
              <Ionicons name="arrow-forward" size={16} color="#ffffff" />
            </TouchableOpacity>
          </View>
        )}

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
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 4,
  },
  profileButton: {
    padding: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: '48%', // Two cards per row
    minHeight: 120,
  },
  statContent: {
    padding: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  statSubtext: {
    fontSize: 10,
    color: '#9ca3af',
    marginTop: 2,
  },
  miniProgress: {
    height: 4,
    marginTop: 4,
  },
  sectionCard: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    color: '#3b82f6',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: 16,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  projectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  projectIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  projectMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  memberCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  memberCountText: {
    fontSize: 12,
    color: '#6b7280',
  },
  projectAction: {
    padding: 4,
  },
  actionsContent: {
    gap: 12,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'flex-start',
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  upgradeCard: {
    marginBottom: 16,
    borderColor: '#3b82f6',
    borderWidth: 1,
    backgroundColor: '#eff6ff',
  },
  upgradeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  upgradeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  upgradeText: {
    flex: 1,
  },
  upgradeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  upgradeDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  upgradeButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  // Nuevos estilos para UI moderna
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 3,
    borderColor: '#F8FAFC',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  notificationCount: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  welcomeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  welcomeContent: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  welcomeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  miniProgressBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 2,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emptyIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyButton: {
    backgroundColor: '#6366F1',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  projectCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  projectCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  projectAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  projectDetails: {
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  membersIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  membersText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  projectArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '48.5%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  actionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  upgradeBanner: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#F3E8FF',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  upgradeIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3E8FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  upgradeTextContainer: {
    flex: 1,
  },
  upgradeBtn: {
    backgroundColor: '#8B5CF6',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  upgradeBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default HomeScreen;
