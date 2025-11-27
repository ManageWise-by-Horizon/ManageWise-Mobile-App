import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useProjectPermissions } from '../../hooks/use-project-permissions';

// Custom components
const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const CardHeader = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.cardHeader}>{children}</View>
);

const CardContent = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.cardContent}>{children}</View>
);

const Badge = ({ text, backgroundColor, textColor, style }: {
  text: string;
  backgroundColor?: string;
  textColor?: string;
  style?: any;
}) => (
  <View style={[styles.badge, { backgroundColor }, style]}>
    <Text style={[styles.badgeText, { color: textColor }]}>{text}</Text>
  </View>
);

interface ProjectPermissionsSummaryProps {
  projectId: string;
  userId: string;
}

export function ProjectPermissionsSummary({ projectId, userId }: ProjectPermissionsSummaryProps) {
  const { permissions, isLoading } = useProjectPermissions(projectId, userId);

  if (isLoading) {
    return (
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>Permisos</Text>
          <ActivityIndicator size="small" color="#6b7280" />
        </View>
        <View style={styles.content}>
          <Text style={styles.loadingText}>Cargando...</Text>
          <Text style={styles.subtitle}>verificando acceso</Text>
        </View>
      </Card>
    );
  }

  const getPermissionLevel = () => {
    if (!permissions) {
      return {
        level: "Sin acceso",
        count: 0,
        color: "#fee2e2",
        textColor: "#991b1b",
        icon: "lock-closed-outline" as const
      };
    }

    if (permissions.manage_permissions || permissions.manage_project) {
      return {
        level: "Admin",
        count: 5,
        color: "#dcfce7",
        textColor: "#166534",
        icon: "settings-outline" as const
      };
    }
    if (permissions.manage_members) {
      return {
        level: "Manager",
        count: 3,
        color: "#dbeafe",
        textColor: "#1e40af",
        icon: "people-outline" as const
      };
    }
    if (permissions.write) {
      return {
        level: "Editor",
        count: 2,
        color: "#fef3c7",
        textColor: "#92400e",
        icon: "shield-outline" as const
      };
    }
    if (permissions.read) {
      return {
        level: "Lector",
        count: 1,
        color: "#f3f4f6",
        textColor: "#374151",
        icon: "lock-closed-outline" as const
      };
    }
    return {
      level: "Sin acceso",
      count: 0,
      color: "#fee2e2",
      textColor: "#991b1b",
      icon: "lock-closed-outline" as const
    };
  };

  const permissionInfo = getPermissionLevel();

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.title}>Tus Permisos</Text>
        <Ionicons name={permissionInfo.icon} size={16} color="#6b7280" />
      </View>
      <View style={styles.content}>
        <View style={styles.infoContainer}>
          <View>
            <Text style={styles.levelText}>{permissionInfo.level}</Text>
            <Text style={styles.subtitle}>
              {permissionInfo.count}/5 permisos
            </Text>
          </View>
          <Badge
            text={permissionInfo.level}
            backgroundColor={permissionInfo.color}
            textColor={permissionInfo.textColor}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingBottom: 12,
  },
  cardContent: {
    padding: 16,
    paddingTop: 0,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  content: {
    paddingTop: 0,
  },
  loadingText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  levelText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
});