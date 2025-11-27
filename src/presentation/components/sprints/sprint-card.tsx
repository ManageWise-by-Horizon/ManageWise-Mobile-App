import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useToast } from '../../hooks/use-toast';
import { createApiUrl } from '../../../infrastructure/services/api-config';

interface Sprint {
  id: string;
  name: string;
  projectName: string;
  startDate: string;
  endDate: string;
  goal: string;
  tasks: string[];
  status: "planning" | "active" | "completed";
}

interface SprintCardProps {
  sprint: Sprint;
  onUpdate: () => void;
  onViewDetails?: (sprintId: string) => void;
}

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

const CardTitle = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <Text style={[styles.cardTitle, style]}>{children}</Text>
);

const CardDescription = ({ children }: { children: React.ReactNode }) => (
  <Text style={styles.cardDescription}>{children}</Text>
);

const Badge = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.badge, style]}>{children}</View>
);

const Button = ({
  children,
  onPress,
  variant = 'default',
  size = 'default',
  style
}: {
  children: React.ReactNode;
  onPress: () => void;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'default' | 'icon';
  style?: any;
}) => (
  <TouchableOpacity
    style={[
      styles.button,
      variant === 'outline' && styles.buttonOutline,
      variant === 'ghost' && styles.buttonGhost,
      size === 'sm' && styles.buttonSm,
      size === 'icon' && styles.buttonIcon,
      style,
    ]}
    onPress={onPress}
  >
    {children}
  </TouchableOpacity>
);

const DropdownMenu = ({ children }: { children: React.ReactNode }) => {
  return <View style={styles.dropdownMenu}>{children}</View>;
};

const DropdownMenuTrigger = ({ children }: { children: React.ReactNode }) => {
  return <View>{children}</View>;
};

const DropdownMenuContent = ({
  children,
  isOpen,
  onClose
}: {
  children: React.ReactNode;
  isOpen?: boolean;
  onClose?: () => void;
}) => {
  if (!isOpen) return null;
  return (
    <View style={styles.dropdownContent}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as any, { onClose })
          : child
      )}
    </View>
  );
};

const DropdownMenuItem = ({
  children,
  onClick,
  onClose,
  style
}: {
  children: React.ReactNode;
  onClick?: () => void;
  onClose?: () => void;
  style?: any;
}) => (
  <TouchableOpacity
    style={[styles.dropdownItem, style]}
    onPress={() => {
      onClick?.();
      onClose?.();
    }}
  >
    {children}
  </TouchableOpacity>
);

export function SprintCard({ sprint, onUpdate, onViewDetails }: SprintCardProps) {
  const { toast } = useToast();
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  const handleDelete = async () => {
    Alert.alert(
      "Eliminar Sprint",
      "¿Estás seguro de que quieres eliminar este sprint?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await fetch(createApiUrl(`/sprints/${sprint.id}`), {
                method: "DELETE",
              });

              toast({
                title: "Sprint eliminado",
                description: "El sprint ha sido eliminado exitosamente",
              });

              onUpdate();
            } catch (error) {
              console.error("[v0] Error deleting sprint:", error);
              toast({
                title: "Error",
                description: "No se pudo eliminar el sprint",
                variant: "destructive",
              });
            }
          },
        },
      ]
    );
  };

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails(sprint.id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      planning: { label: "Planificación", color: "#fbbf24" }, // chart-4 equivalent
      active: { label: "Activo", color: "#f59e0b" }, // chart-3 equivalent
      completed: { label: "Completado", color: "#10b981" }, // chart-2 equivalent
    };
    return statusMap[status as keyof typeof statusMap] || { label: status, color: "#6b7280" };
  };

  const statusBadge = getStatusBadge(sprint.status);

  return (
    <Card style={styles.sprintCard}>
      <CardHeader>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={styles.statusRow}>
              <Ionicons name="calendar-outline" size={20} color="#3b82f6" />
              <Badge style={{ backgroundColor: statusBadge.color }}>
                <Text style={styles.badgeText}>{statusBadge.label}</Text>
              </Badge>
            </View>
            <CardTitle style={styles.sprintTitle}>{sprint.name}</CardTitle>
            <CardDescription>{sprint.projectName}</CardDescription>
          </View>
          <View style={styles.dropdownContainer}>
            <Button
              variant="ghost"
              size="icon"
              onPress={() => setDropdownOpen(!dropdownOpen)}
            >
              <Ionicons name="ellipsis-vertical" size={16} color="#6b7280" />
            </Button>
            <DropdownMenu>
              <DropdownMenuContent
                isOpen={dropdownOpen}
                onClose={() => setDropdownOpen(false)}
              >
                <DropdownMenuItem onClick={handleViewDetails}>
                  <Ionicons name="eye-outline" size={16} color="#374151" />
                  <Text style={styles.dropdownText}>Ver Detalles</Text>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDelete}
                  style={styles.dropdownItemDestructive}
                >
                  <Ionicons name="trash-outline" size={16} color="#dc2626" />
                  <Text style={[styles.dropdownText, styles.dropdownTextDestructive]}>
                    Eliminar
                  </Text>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </View>
        </View>
      </CardHeader>
      <CardContent>
        <View style={styles.contentSection}>
          <Text style={styles.dateText}>
            {formatDate(sprint.startDate)} - {formatDate(sprint.endDate)}
          </Text>
          <Text style={styles.goalText} numberOfLines={2}>
            {sprint.goal}
          </Text>
        </View>

        <View style={styles.tasksSection}>
          <View style={styles.tasksInfo}>
            <Ionicons name="list-outline" size={16} color="#6b7280" />
            <Text style={styles.tasksText}>{sprint.tasks.length} tareas</Text>
          </View>
        </View>

        <Button
          variant="outline"
          onPress={handleViewDetails}
          style={styles.viewButton}
        >
          <Text style={styles.viewButtonText}>Ver Sprint</Text>
        </Button>
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    padding: 16,
    paddingBottom: 12,
  },
  cardContent: {
    padding: 16,
    paddingTop: 0,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    justifyContent: 'center',
  },
  buttonOutline: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },
  buttonSm: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  buttonIcon: {
    width: 32,
    height: 32,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  dropdownMenu: {
    position: 'relative',
  },
  dropdownContent: {
    position: 'absolute',
    top: '100%',
    right: 0,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 6,
    padding: 4,
    minWidth: 160,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 4,
  },
  dropdownItemDestructive: {
    // Additional styling for destructive items
  },
  dropdownText: {
    fontSize: 14,
    color: '#374151',
  },
  dropdownTextDestructive: {
    color: '#dc2626',
  },
  sprintCard: {
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sprintTitle: {
    marginTop: 8,
    marginBottom: 4,
  },
  dropdownContainer: {
    position: 'relative',
  },
  contentSection: {
    marginBottom: 16,
  },
  dateText: {
    fontSize: 14,
    color: '#6b7280',
  },
  goalText: {
    fontSize: 14,
    color: '#374151',
    marginTop: 8,
    lineHeight: 20,
  },
  tasksSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tasksInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tasksText: {
    fontSize: 14,
    color: '#6b7280',
  },
  viewButton: {
    width: '100%',
  },
  viewButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
  },
});