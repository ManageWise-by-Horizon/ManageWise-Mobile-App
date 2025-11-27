import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useAuth } from '../../../providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Ionicons } from '@expo/vector-icons';
import { OKRCard } from '../../../components/okrs/okr-card';
import { OKRFilters } from '../../../components/okrs/okr-filters';
import {
  OKRsLoading,
  OKRsError,
  OKRsEmpty,
  OKRsNoResults
} from '../../../components/okrs/okr-states';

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

const OKRsScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [okrs, setOkrs] = useState<OKR[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOwner, setFilterOwner] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterQuarter, setFilterQuarter] = useState<string>('all');

  // Mock data - replace with real API calls
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock users
        const mockUsers: User[] = [
          { id: user?.id || '1', name: user?.name || 'Usuario Actual' },
          { id: '2', name: 'María García' },
          { id: '3', name: 'Carlos Rodríguez' },
          { id: '4', name: 'Ana López' },
        ];

        // Mock OKRs
        const mockOkrs: OKR[] = [
          {
            id: '1',
            projectId: 'project-1',
            title: 'Implementar sistema de autenticación',
            description: 'Desarrollar un sistema robusto de autenticación con soporte para múltiples proveedores',
            type: 'objective',
            ownerId: user?.id || '1',
            quarter: 'Q4 2025',
            status: 'in_progress',
            progress: 75,
            startDate: '2025-10-01',
            endDate: '2025-12-31',
            createdAt: '2025-10-01T00:00:00Z',
            keyResults: [
              {
                id: 'kr-1',
                title: 'Completar integración OAuth',
                description: 'Integrar autenticación con Google, GitHub y Microsoft',
                targetValue: 3,
                currentValue: 2,
                unit: 'proveedores',
                status: 'in_progress',
              },
              {
                id: 'kr-2',
                title: 'Implementar MFA',
                description: 'Agregar autenticación de dos factores',
                targetValue: 1,
                currentValue: 1,
                unit: 'feature',
                status: 'completed',
              },
              {
                id: 'kr-3',
                title: 'Cobertura de tests',
                description: 'Alcanzar 90% de cobertura en tests de autenticación',
                targetValue: 90,
                currentValue: 85,
                unit: 'percentage',
                status: 'in_progress',
              },
            ],
          },
          {
            id: '2',
            projectId: 'project-1',
            title: 'Mejorar rendimiento de la aplicación',
            description: 'Optimizar el rendimiento general de la aplicación móvil y web',
            type: 'objective',
            ownerId: '2',
            quarter: 'Q1 2026',
            status: 'not_started',
            progress: 0,
            startDate: '2026-01-01',
            endDate: '2026-03-31',
            createdAt: '2025-11-01T00:00:00Z',
            keyResults: [
              {
                id: 'kr-4',
                title: 'Reducir tiempo de carga inicial',
                description: 'Reducir el tiempo de carga inicial a menos de 2 segundos',
                targetValue: 2,
                currentValue: 0,
                unit: 'seconds',
                status: 'not_started',
              },
              {
                id: 'kr-5',
                title: 'Optimizar consultas API',
                description: 'Reducir el número de consultas API en un 50%',
                targetValue: 50,
                currentValue: 0,
                unit: 'percentage',
                status: 'not_started',
              },
            ],
          },
          {
            id: '3',
            projectId: 'project-2',
            title: 'Lanzar nueva funcionalidad de analytics',
            description: 'Desarrollar y lanzar el módulo de analytics avanzado',
            type: 'objective',
            ownerId: '3',
            quarter: 'Q4 2025',
            status: 'completed',
            progress: 100,
            startDate: '2025-09-01',
            endDate: '2025-11-30',
            createdAt: '2025-09-01T00:00:00Z',
            keyResults: [
              {
                id: 'kr-6',
                title: 'Implementar dashboard',
                description: 'Crear dashboard completo con métricas en tiempo real',
                targetValue: 1,
                currentValue: 1,
                unit: 'dashboard',
                status: 'completed',
              },
              {
                id: 'kr-7',
                title: 'Integrar predicciones ML',
                description: 'Agregar modelos de machine learning para predicciones',
                targetValue: 5,
                currentValue: 5,
                unit: 'modelos',
                status: 'completed',
              },
            ],
          },
        ];

        setOkrs(mockOkrs);
        setUsers(mockUsers);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Filter OKRs
  const filteredOkrs = okrs.filter(okr => {
    const matchesSearch = okr.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         okr.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesOwner = filterOwner === 'all' || okr.ownerId === filterOwner;
    const matchesStatus = filterStatus === 'all' || okr.status === filterStatus;
    const matchesQuarter = filterQuarter === 'all' || okr.quarter === filterQuarter;

    return matchesSearch && matchesOwner && matchesStatus && matchesQuarter;
  });

  const getUserName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user?.name || 'Usuario desconocido';
  };

  const handleRetry = () => {
    // Reload the screen
    navigation.replace('OKRs');
  };

  const handleCreateFirst = () => {
    Alert.alert('Crear OKR', 'Funcionalidad de creación próximamente disponible');
  };

  const handleCreateOKR = () => {
    Alert.alert('Crear OKR', 'Funcionalidad de creación próximamente disponible');
  };

  const handleEditOKR = (okr: OKR) => {
    Alert.alert('Editar OKR', `Editar: ${okr.title}`);
  };

  const handleDeleteOKR = (okrId: string) => {
    Alert.alert(
      'Eliminar OKR',
      '¿Estás seguro de que quieres eliminar este OKR?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            setOkrs(prev => prev.filter(okr => okr.id !== okrId));
          },
        },
      ]
    );
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterOwner('all');
    setFilterStatus('all');
    setFilterQuarter('all');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <OKRsLoading />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <OKRsError error={error} onRetry={handleRetry} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Ionicons name="trophy-outline" size={32} color="#3b82f6" />
            <View style={styles.headerText}>
              <Text style={styles.title}>OKRs del Proyecto</Text>
              <Text style={styles.subtitle}>
                Objetivos y Resultados Clave para monitorear el progreso del equipo
              </Text>
            </View>
          </View>
          <Button onPress={handleCreateOKR}>
            <Ionicons name="trophy-outline" size={16} color="#ffffff" />
            <Text style={styles.createButtonText}>Crear OKR</Text>
          </Button>
        </View>

        {/* Empty State */}
        {okrs.length === 0 && (
          <OKRsEmpty onCreateFirst={handleCreateFirst} />
        )}

        {/* Content when OKRs exist */}
        {okrs.length > 0 && (
          <>
            {/* Filters */}
            <OKRFilters
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filterOwner={filterOwner}
              setFilterOwner={setFilterOwner}
              filterStatus={filterStatus}
              setFilterStatus={setFilterStatus}
              filterQuarter={filterQuarter}
              setFilterQuarter={setFilterQuarter}
              users={users}
              onClearFilters={handleClearFilters}
            />

            {/* No results from filters */}
            {filteredOkrs.length === 0 && <OKRsNoResults />}

            {/* OKRs List */}
            {filteredOkrs.length > 0 && (
              <View style={styles.okrsList}>
                {filteredOkrs.map((okr) => (
                  <OKRCard
                    key={okr.id}
                    okr={okr}
                    getUserName={getUserName}
                    onEdit={handleEditOKR}
                    onDelete={handleDeleteOKR}
                  />
                ))}
              </View>
            )}
          </>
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
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  okrsList: {
    gap: 16,
  },
});

export default OKRsScreen;