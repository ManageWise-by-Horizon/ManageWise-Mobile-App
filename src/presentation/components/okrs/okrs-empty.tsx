import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface OKRsEmptyProps {
  onCreateFirst: () => void;
  projectName?: string;
}

export function OKRsEmpty({ onCreateFirst, projectName }: OKRsEmptyProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="trophy-outline" size={32} color="#2563eb" />
        </View>
        <Text style={styles.title}>No hay OKRs definidos</Text>
        <Text style={styles.description}>
          {projectName
            ? `El proyecto "${projectName}" aún no tiene OKRs definidos. Crea el primer objetivo para comenzar a establecer las metas del proyecto.`
            : 'Aún no hay OKRs definidos en este proyecto. Crea el primer objetivo para comenzar a establecer las metas.'}
        </Text>
      </View>
      <View style={styles.content}>
        <TouchableOpacity style={styles.button} onPress={onCreateFirst}>
          <Ionicons name="add" size={16} color="#ffffff" />
          <Text style={styles.buttonText}>Crear primer OKR</Text>
        </TouchableOpacity>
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
    backgroundColor: '#dbeafe',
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
    backgroundColor: '#2563eb',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});