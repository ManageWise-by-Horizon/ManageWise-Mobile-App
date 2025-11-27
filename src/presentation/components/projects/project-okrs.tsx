import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../providers/AuthProvider';
import { createApiUrl } from '../../../infrastructure/services/api-config';
import { OKRCard } from '../okrs/okr-card';
import { OKRFilters } from '../okrs/okr-filters';
import { OKRsLoading, OKRsError } from '../okrs/okr-states';
import { OKRsEmpty } from '../okrs/okrs-empty';
import { OKRsNoResults } from '../okrs/okrs-no-results';
import { CreateOKRDialog } from '../okrs/create-okr-dialog';
import { EditOKRDialog } from '../okrs/edit-okr-dialog';
import { DeleteOKRDialog } from '../okrs/delete-okr-dialog';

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

interface ProjectOKRsProps {
  projectId: string;
  projectName: string;
  members: User[];
}

// Custom components
const Button = ({ children, onPress, disabled, variant, style }: {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  variant?: string;
  style?: any;
}) => (
  <TouchableOpacity
    style={[
      styles.button,
      variant === 'outline' && styles.buttonOutline,
      disabled && styles.buttonDisabled,
      style
    ]}
    onPress={onPress}
    disabled={disabled}
  >
    {children}
  </TouchableOpacity>
);

export function ProjectOKRs({ projectId, projectName, members }: ProjectOKRsProps) {
  const { user } = useAuth();
  const [okrs, setOkrs] = useState<OKR[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOwner, setFilterOwner] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterQuarter, setFilterQuarter] = useState<string>('all');

  // Estados para diálogos
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedOKR, setSelectedOKR] = useState<OKR | null>(null);

  // Función para cargar OKRs del proyecto
  const fetchProjectOKRs = async () => {
    try {
      setLoading(true);
      setError(null);

      // Obtener OKRs reales desde la API
      const url = createApiUrl(`/okrs?projectId=${projectId}`);
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Error al cargar los OKRs');
      }

      const projectOkrs = await response.json();
      setOkrs(projectOkrs);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido al cargar OKRs');
    } finally {
      setLoading(false);
    }
  };

  // Cargar OKRs específicos del proyecto
  useEffect(() => {
    fetchProjectOKRs();
  }, [projectId]);

  // Filtrar OKRs según criterios de búsqueda
  const filteredOkrs = okrs.filter(okr => {
    const matchesSearch = okr.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         okr.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesOwner = filterOwner === 'all' || okr.ownerId === filterOwner;
    const matchesStatus = filterStatus === 'all' || okr.status === filterStatus;
    const matchesQuarter = filterQuarter === 'all' || okr.quarter === filterQuarter;

    return matchesSearch && matchesOwner && matchesStatus && matchesQuarter;
  });

  const getUserName = (userId: string) => {
    const member = members.find(m => m.id === userId);
    return member?.name || 'Usuario desconocido';
  };

  const handleRetry = () => {
    fetchProjectOKRs();
  };

  const handleCreateFirst = () => {
    setIsCreateDialogOpen(true);
  };

  const handleCreateOKR = () => {
    setIsCreateDialogOpen(true);
  };

  const handleEditOKR = (okr: OKR) => {
    setSelectedOKR(okr);
    setIsEditDialogOpen(true);
  };

  const handleDeleteOKR = (okrId: string) => {
    const okr = okrs.find(o => o.id === okrId);
    if (okr) {
      setSelectedOKR(okr);
      setIsDeleteDialogOpen(true);
    }
  };

  const handleOKRCreated = () => {
    // Recargar OKRs después de crear
    fetchProjectOKRs();
  };

  const handleOKRUpdated = () => {
    // Recargar OKRs después de actualizar
    fetchProjectOKRs();
  };

  const handleOKRDeleted = () => {
    // Recargar OKRs después de eliminar
    fetchProjectOKRs();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterOwner('all');
    setFilterStatus('all');
    setFilterQuarter('all');
  };

  if (loading) {
    return <OKRsLoading />;
  }

  if (error) {
    return <OKRsError error={error} onRetry={handleRetry} />;
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.titleContainer}>
            <Ionicons name="radio-button-on-outline" size={24} color="#3b82f6" />
            <Text style={styles.title}>OKRs del Proyecto</Text>
          </View>
          <Text style={styles.subtitle}>
            Objetivos y Resultados Clave para {'\u201C'}
            {projectName}
            {'\u201D'}
          </Text>
        </View>
        <Button onPress={handleCreateOKR} style={styles.createButton}>
          <Ionicons name="add" size={16} color="#ffffff" />
          <Text style={styles.createButtonText}>Crear OKR</Text>
        </Button>
      </View>

      {/* Dialogs CRUD */}
      <CreateOKRDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        projectId={projectId}
        projectName={projectName}
        members={members}
        onOKRCreated={handleOKRCreated}
      />
      <EditOKRDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        okr={selectedOKR}
        projectName={projectName}
        members={members}
        onOKRUpdated={handleOKRUpdated}
      />
      <DeleteOKRDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        okr={selectedOKR}
        projectName={projectName}
        onOKRDeleted={handleOKRDeleted}
      />

      {/* Dashboard vacío */}
      {okrs.length === 0 && (
        <OKRsEmpty onCreateFirst={handleCreateFirst} projectName={projectName} />
      )}

      {/* Contenido cuando hay OKRs */}
      {okrs.length > 0 && (
        <View style={styles.content}>
          {/* Filtros */}
          <OKRFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterOwner={filterOwner}
            setFilterOwner={setFilterOwner}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            filterQuarter={filterQuarter}
            setFilterQuarter={setFilterQuarter}
            users={members}
            onClearFilters={handleClearFilters}
          />

          {/* Dashboard con filtros sin resultados */}
          {filteredOkrs.length === 0 && (
            <OKRsNoResults onClearFilters={handleClearFilters} />
          )}

          {/* Lista de OKRs */}
          {filteredOkrs.length > 0 && (
            <View style={styles.okrsGrid}>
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
        </View>
      )}
    </ScrollView>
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
    alignItems: 'flex-start',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerContent: {
    flex: 1,
    marginRight: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  content: {
    padding: 20,
  },
  okrsGrid: {
    gap: 16,
  },
  // Custom component styles
  button: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});