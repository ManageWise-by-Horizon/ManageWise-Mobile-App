import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface User {
  id: string;
  name: string;
  avatar?: string;
}

interface OKRFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterOwner: string;
  setFilterOwner: (owner: string) => void;
  filterStatus: string;
  setFilterStatus: (status: string) => void;
  filterQuarter: string;
  setFilterQuarter: (quarter: string) => void;
  users: User[];
  onClearFilters: () => void;
}

export function OKRFilters({
  searchTerm,
  setSearchTerm,
  filterOwner,
  setFilterOwner,
  filterStatus,
  setFilterStatus,
  filterQuarter,
  setFilterQuarter,
  users,
  onClearFilters,
}: OKRFiltersProps) {
  const hasActiveFilters =
    searchTerm ||
    filterOwner !== 'all' ||
    filterStatus !== 'all' ||
    filterQuarter !== 'all';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="filter-outline" size={20} color="#374151" />
          <Text style={styles.title}>Filtros</Text>
        </View>
        {hasActiveFilters && (
          <TouchableOpacity style={styles.clearButton} onPress={onClearFilters}>
            <Ionicons name="close" size={16} color="#6b7280" />
            <Text style={styles.clearButtonText}>Limpiar filtros</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.filtersGrid}>
          <View style={styles.filterItem}>
            <Text style={styles.label}>Buscar</Text>
            <View style={styles.searchInputContainer}>
              <Ionicons
                name="search-outline"
                size={16}
                color="#9ca3af"
                style={styles.searchIcon}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar OKRs..."
                value={searchTerm}
                onChangeText={setSearchTerm}
              />
            </View>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.label}>Responsable</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={filterOwner}
                onValueChange={setFilterOwner}
                style={styles.picker}
              >
                <Picker.Item label="Todos los responsables" value="all" />
                {users.map((user) => (
                  <Picker.Item key={user.id} label={user.name} value={user.id} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.label}>Estado</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={filterStatus}
                onValueChange={setFilterStatus}
                style={styles.picker}
              >
                <Picker.Item label="Todos los estados" value="all" />
                <Picker.Item label="No iniciado" value="not_started" />
                <Picker.Item label="En progreso" value="in_progress" />
                <Picker.Item label="En riesgo" value="at_risk" />
                <Picker.Item label="Completado" value="completed" />
              </Picker>
            </View>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.label}>Trimestre</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={filterQuarter}
                onValueChange={setFilterQuarter}
                style={styles.picker}
              >
                <Picker.Item label="Todos los trimestres" value="all" />
                <Picker.Item label="Q1 2026" value="Q1 2026" />
                <Picker.Item label="Q2 2026" value="Q2 2026" />
                <Picker.Item label="Q3 2026" value="Q3 2026" />
                <Picker.Item label="Q4 2026" value="Q4 2026" />
              </Picker>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 8,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  clearButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  content: {
    // Container for filters
  },
  filtersGrid: {
    flexDirection: width > 768 ? 'row' : 'column',
    flexWrap: width > 768 ? 'wrap' : 'nowrap',
    gap: 16,
  },
  filterItem: {
    flex: width > 768 ? 1 : undefined,
    minWidth: width > 768 ? 200 : undefined,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  searchIcon: {
    marginLeft: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: 'transparent',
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
});