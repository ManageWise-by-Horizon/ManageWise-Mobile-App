import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface OKRsNoResultsProps {
  onClearFilters?: () => void;
}

export function OKRsNoResults({ onClearFilters }: OKRsNoResultsProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="search-outline" size={32} color="#9ca3af" />
        </View>
        <Text style={styles.title}>No se encontraron OKRs</Text>
        <Text style={styles.description}>
          No hay OKRs que coincidan con los filtros aplicados. Prueba ajustar los criterios de búsqueda o limpia los filtros para ver todos los OKRs.
        </Text>
      </View>
      <View style={styles.content}>
        {onClearFilters && (
          <TouchableOpacity style={styles.button} onPress={onClearFilters}>
            <Ionicons name="close" size={16} color="#374151" />
            <Text style={styles.buttonText}>Limpiar filtros</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#d1d5db',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    margin: 16,
  },
  header: {
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 24,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 400,
  },
  content: {
    alignItems: 'center',
    paddingBottom: 48,
    paddingTop: 24,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});