import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../providers/AuthProvider';
import { createApiUrl } from '../../../../infrastructure/services/api-config';
import { Card, CardHeader, CardContent, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '../../../components/ui/avatar';
import { useToast } from '../../../hooks/use-toast';
import { ProjectBacklog } from '../../../components/projects/project-backlog';
import { ProjectBoard } from '../../../components/projects/project-board';
import { ProjectChat } from '../../../components/projects/project-chat';
import { ProjectOKRs } from '../../../components/projects/project-okrs';
import { ProjectHistoryDashboard } from '../../../components/projects/project-history-dashboard';
import { ProjectPermissionsSummary } from '../../../components/projects/project-permissions-summary';
import { PermissionGuard } from '../../../components/projects/permission-guard';

type RootStackParamList = any;

type ProjectDetailRouteProp = RouteProp<Record<string, { projectId: string }>, string>;

export default function ProjectDetailScreen() {
  const route = useRoute<ProjectDetailRouteProp>();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const { toast } = useToast();
  const projectId = (route.params as any)?.projectId;

  const [project, setProject] = useState<any | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [memberPermissions, setMemberPermissions] = useState<Record<string, any>>({});
  const [userStories, setUserStories] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [sprints, setSprints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<'summary' | 'backlog' | 'chat' | 'board' | 'okrs' | 'timeline' | 'history' | 'calendar'>('summary');
  const [isChatVisible, setIsChatVisible] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    fetchProjectDetails();
  }, [projectId]);

  const fetchProjectDetails = async () => {
    try {
      setIsLoading(true);
      const projectRes = await fetch(createApiUrl(`/projects/${projectId}`));
      if (!projectRes.ok) throw new Error('Proyecto no encontrado');
      const projectData = await projectRes.json();
      setProject(projectData);

      // users
      const usersRes = await fetch(createApiUrl('/users'));
      const usersData = usersRes.ok ? await usersRes.json() : [];
      const projectMembers = usersData.filter((u: any) => projectData.members.includes(u.id));
      setMembers(projectMembers);

      // permissions
      const permissionsPromises = projectMembers.map(async (member: any) => {
        const permRes = await fetch(createApiUrl(`/projectPermissions?projectId=${projectId}&userId=${member.id}`));
        const perms = permRes.ok ? await permRes.json() : [];
        return { userId: member.id, permission: perms[0] };
      });
      const permissionsResults = await Promise.all(permissionsPromises);
      const permissionsMap = permissionsResults.reduce((acc: any, { userId, permission }: any) => {
        if (permission) acc[userId] = permission;
        return acc;
      }, {} as Record<string, any>);
      setMemberPermissions(permissionsMap);

      // user stories
      const userStoriesRes = await fetch(createApiUrl(`/userStories?projectId=${projectId}`));
      const userStoriesData = userStoriesRes.ok ? await userStoriesRes.json() : [];
      setUserStories(userStoriesData);

      // tasks (fetch all and filter)
      const allTasksRes = await fetch(createApiUrl('/tasks'));
      const allTasksData = allTasksRes.ok ? await allTasksRes.json() : [];
      const projectTasks = allTasksData.filter((t: any) => t.projectId === projectId);
      setTasks(projectTasks);

      // sprints
      const sprintsRes = await fetch(createApiUrl(`/sprints?projectId=${projectId}`));
      const sprintsData = sprintsRes.ok ? await sprintsRes.json() : [];
      setSprints(sprintsData);
    } catch (error) {
      console.error('Error fetching project details:', error);
      toast({ title: 'Error', description: 'No se pudo cargar el proyecto', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const getRoleBadge = (role: string) => {
    const roleMap: Record<string, { label: string; color: string }> = {
      scrum_master: { label: 'Scrum Master', color: 'bg-chart-1 text-white' },
      product_owner: { label: 'Product Owner', color: 'bg-chart-2 text-white' },
      developer: { label: 'Developer', color: 'bg-chart-3 text-white' },
      tester: { label: 'Tester', color: 'bg-chart-4 text-white' },
      designer: { label: 'Designer', color: 'bg-chart-5 text-white' },
      stakeholder: { label: 'Stakeholder', color: 'bg-blue-100 text-blue-800' },
    };
    return roleMap[role] || { label: role, color: 'bg-muted' };
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </SafeAreaView>
    );
  }

  if (!project) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Proyecto no encontrado</Text>
          <Button onPress={() => navigation.navigate('Projects')}>Volver a Proyectos</Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Button variant="ghost" onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={18} color="#374151" />
            </Button>
            <View>
              <Text style={styles.title}>{project.name}</Text>
              <Text style={styles.subtitle}>{project.description}</Text>
            </View>
          </View>
          <View>
            <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
              {project.status === 'active' ? 'Activo' : 'Inactivo'}
            </Badge>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <Text style={styles.statText}>{formatDate(project.timeline?.startDate || project.timeline?.start)}</Text>
              <Text style={styles.muted}>hasta {formatDate(project.timeline?.estimatedEndDate || project.timeline?.end)}</Text>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Miembros</CardTitle>
            </CardHeader>
            <CardContent>
              <Text style={styles.statText}>{members.length}</Text>
              <Text style={styles.muted}>miembros activos</Text>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Objetivos</CardTitle>
            </CardHeader>
            <CardContent>
              <Text style={styles.statText}>{project.objectives?.length || 0}</Text>
              <Text style={styles.muted}>objetivos definidos</Text>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Permisos</CardTitle>
            </CardHeader>
            <CardContent>
              <ProjectPermissionsSummary projectId={projectId} userId={user?.id || ''} />
            </CardContent>
          </Card>
        </View>

        <Tabs value={activeView} onValueChange={(v: any) => setActiveView(v)}>
          <TabsList>
            <TabsTrigger value="summary">Resumen</TabsTrigger>
            <TabsTrigger value="backlog">Backlog</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="board">Board</TabsTrigger>
            <TabsTrigger value="okrs">OKRs</TabsTrigger>
            <TabsTrigger value="history">Historial</TabsTrigger>
          </TabsList>

          <TabsContent value="summary">
            <View style={styles.gridTwo}>
              <Card>
                <CardHeader>
                  <CardTitle>Objetivos del Proyecto</CardTitle>
                </CardHeader>
                <CardContent>
                  {!project.objectives ? (
                    <Text style={styles.muted}>No hay objetivos definidos</Text>
                  ) : Array.isArray(project.objectives) ? (
                    project.objectives.length === 0 ? (
                      <Text style={styles.muted}>No hay objetivos definidos</Text>
                    ) : (
                      project.objectives.map((o: string, i: number) => (
                        <View key={i} style={styles.objectiveRow}>
                          <Ionicons name="trophy" size={16} color="#3b82f6" />
                          <Text style={styles.objectiveText}>{o}</Text>
                        </View>
                      ))
                    )
                  ) : (
                    <View style={styles.objectiveRow}>
                      <Ionicons name="trophy" size={16} color="#3b82f6" />
                      <Text style={styles.objectiveText}>{project.objectives}</Text>
                    </View>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Miembros del Equipo</CardTitle>
                </CardHeader>
                <CardContent>
                  {members.length === 0 ? (
                    <Text style={styles.muted}>No hay miembros en el equipo</Text>
                  ) : (
                    members.map((m: any) => (
                      <View key={m.id} style={styles.memberRow}>
                        <Avatar>
                          <AvatarImage source={{ uri: m.avatar || undefined }} />
                          <AvatarFallback>{(m.name || '').split(' ').map((n: string) => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <View style={styles.memberInfo}>
                          <Text style={styles.memberName}>{m.name}</Text>
                          {memberPermissions[m.id] && (
                            <Badge style={{ marginTop: 4 }}>{getRoleBadge(memberPermissions[m.id].role).label}</Badge>
                          )}
                        </View>
                      </View>
                    ))
                  )}
                </CardContent>
              </Card>
            </View>
          </TabsContent>

          <TabsContent value="backlog">
            <ProjectBacklog projectId={projectId} projectName={project.name} externalUserStories={userStories} />
          </TabsContent>

          <TabsContent value="chat">
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubble-ellipses-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyTitle}>Chat con IA</Text>
              <Text style={styles.emptyMessage}>
                Conversa con la IA sobre este proyecto. Obtén recomendaciones, analiza datos y recibe ayuda para gestionar tu proyecto.
              </Text>
              <Button onPress={() => setIsChatVisible(true)}>
                <Ionicons name="chatbubble-ellipses-outline" size={16} color="#ffffff" />
                <Text style={{ color: '#ffffff', marginLeft: 8 }}>Iniciar Chat</Text>
              </Button>
            </View>
          </TabsContent>

          <TabsContent value="board">
            <ProjectBoard projectId={projectId} tasks={tasks} members={members} onUpdate={fetchProjectDetails} />
          </TabsContent>

          <TabsContent value="okrs">
            <ProjectOKRs projectId={projectId} projectName={project.name} members={members} />
          </TabsContent>

          <TabsContent value="history">
            <ProjectHistoryDashboard projectId={projectId} />
          </TabsContent>
        </Tabs>
      </ScrollView>

      <ProjectChat
        projectId={projectId}
        projectContext={{
          projectName: project.name,
          description: project.description,
          objectives: project.objectives,
          timeline: project.timeline,
          productBacklog: userStories,
          tasks,
          sprints,
          teamMembers: members
        }}
        initialPrompt={project.structuredPrompt}
        onDataUpdate={fetchProjectDetails}
        visible={isChatVisible}
        onClose={() => setIsChatVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  scrollContent: { padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backButton: { marginRight: 8 },
  title: { fontSize: 20, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 14, color: '#6b7280' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  statText: { fontSize: 16, fontWeight: '600' },
  muted: { color: '#6b7280', marginTop: 4 },
  gridTwo: { flexDirection: 'row', gap: 12 },
  objectiveRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  objectiveText: { marginLeft: 8 },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  memberInfo: { flex: 1 },
  memberName: { fontSize: 14, fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  emptyMessage: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 16, lineHeight: 20 },
});
