import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useToast } from "../../hooks/use-toast"
import { createApiUrl } from "../../../infrastructure/services/api-config"
import { apiRequest } from "../../../infrastructure/services/api-config"

interface Backlog {
  id: string
  projectId: string
  projectName: string
  type: "product" | "sprint"
  items: string[]
  createdAt: string
  status: string
}

interface BacklogCardProps {
  backlog: Backlog
  onUpdate: () => void
  onViewDetails: (id: string) => void
}

export function BacklogCard({ backlog, onUpdate, onViewDetails }: BacklogCardProps) {
  const { toast } = useToast()

  const handleDelete = async () => {
    Alert.alert(
      "Eliminar Backlog",
      "¿Estás seguro de que quieres eliminar este backlog?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await apiRequest(createApiUrl(`/backlogs/${backlog.id}`), {
                method: "DELETE",
              })

              toast({
                title: "Backlog eliminado",
                description: "El backlog ha sido eliminado exitosamente",
              })

              onUpdate()
            } catch (error) {
              console.error("Error deleting backlog:", error)
              toast({
                title: "Error",
                description: "No se pudo eliminar el backlog",
                variant: "destructive",
              })
            }
          },
        },
      ]
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.badgeContainer}>
            <Ionicons name="list" size={20} color="#007bff" />
            <View style={[styles.badge, backlog.type === "product" ? styles.badgePrimary : styles.badgeSecondary]}>
              <Text style={styles.badgeText}>
                {backlog.type === "product" ? "Product Backlog" : "Sprint Backlog"}
              </Text>
            </View>
          </View>
          <Text style={styles.title}>{backlog.projectName}</Text>
          <Text style={styles.description}>Creado el {formatDate(backlog.createdAt)}</Text>
        </View>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <Ionicons name="trash" size={20} color="#dc3545" />
        </TouchableOpacity>
      </View>
      <View style={styles.content}>
        <View style={styles.itemCount}>
          <Text style={styles.itemLabel}>Items en backlog</Text>
          <Text style={styles.itemCountText}>{backlog.items?.length || 0}</Text>
        </View>

        <TouchableOpacity onPress={() => onViewDetails(backlog.id)} style={styles.viewButton}>
          <Text style={styles.viewButtonText}>Ver User Stories</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerContent: {
    flex: 1,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  badge: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgePrimary: {
    backgroundColor: '#007bff',
  },
  badgeSecondary: {
    backgroundColor: '#6c757d',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#666',
  },
  deleteButton: {
    padding: 8,
  },
  content: {
    gap: 16,
  },
  itemCount: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemLabel: {
    fontSize: 14,
    color: '#666',
  },
  itemCountText: {
    fontSize: 14,
    fontWeight: '600',
  },
  viewButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#007bff',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#007bff',
    fontSize: 16,
  },
})