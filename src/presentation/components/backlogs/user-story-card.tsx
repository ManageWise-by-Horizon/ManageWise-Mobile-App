import { View, Text, TouchableOpacity, StyleSheet, Alert, FlatList } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useToast } from "../../hooks/use-toast"
import { createApiUrl } from "../../../infrastructure/services/api-config"
import { apiRequest } from "../../../infrastructure/services/api-config"
import { getPriorityColors, getPriorityLabel } from "../../utils/ui-helpers"

interface UserStory {
  id: string
  title: string
  description: string
  acceptanceCriteria: string[]
  priority: "high" | "medium" | "low"
  storyPoints: number
  status: string
  aiGenerated?: boolean
  qualityMetrics?: {
    bleu: number
    rouge: number
  }
}

interface UserStoryCardProps {
  story: UserStory
  onUpdate: () => void
  onEdit: (story: UserStory) => void
}

export function UserStoryCard({ story, onUpdate, onEdit }: UserStoryCardProps) {
  const { toast } = useToast()

  const handleDelete = async () => {
    Alert.alert(
      "Eliminar User Story",
      "¿Estás seguro de que quieres eliminar esta user story?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await apiRequest(createApiUrl(`/userStories/${story.id}`), {
                method: "DELETE",
              })

              toast({
                title: "User Story eliminada",
                description: "La user story ha sido eliminada exitosamente",
              })

              onUpdate()
            } catch (error) {
              console.error("Error deleting user story:", error)
              toast({
                title: "Error",
                description: "No se pudo eliminar la user story",
                variant: "destructive",
              })
            }
          },
        },
      ]
    )
  }

  const priorityColors = getPriorityColors(story.priority)

  const renderCriteriaItem = ({ item, index }: { item: string; index: number }) => (
    <View key={index} style={styles.criteriaItem}>
      <Ionicons name="checkmark-circle" size={16} color="#28a745" />
      <Text style={styles.criteriaText}>{item}</Text>
    </View>
  )

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.badges}>
            <View style={[styles.badge, { backgroundColor: priorityColors.bg }]}>
              <Text style={[styles.badgeText, { color: priorityColors.text }]}>{getPriorityLabel(story.priority)}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{story.storyPoints} pts</Text>
            </View>
            {story.aiGenerated && (
              <View style={styles.badgeAI}>
                <Ionicons name="sparkles" size={12} color="#fff" />
                <Text style={styles.badgeText}>IA</Text>
              </View>
            )}
          </View>
          <Text style={styles.title}>{story.title}</Text>
          <Text style={styles.description}>{story.description}</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => onEdit(story)} style={styles.actionButton}>
            <Ionicons name="pencil" size={20} color="#007bff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
            <Ionicons name="trash" size={20} color="#dc3545" />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.criteriaTitle}>Criterios de Aceptación</Text>
        <FlatList
          data={story.acceptanceCriteria}
          renderItem={renderCriteriaItem}
          keyExtractor={(item, index) => index.toString()}
          scrollEnabled={false}
        />

        {story.aiGenerated && story.qualityMetrics && (
          <View style={styles.metrics}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>BLEU Score</Text>
              <Text style={styles.metricValue}>{(story.qualityMetrics.bleu * 100).toFixed(1)}%</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>ROUGE Score</Text>
              <Text style={styles.metricValue}>{(story.qualityMetrics.rouge * 100).toFixed(1)}%</Text>
            </View>
          </View>
        )}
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
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  badgeHigh: {
    backgroundColor: '#dc3545',
  },
  badgeMedium: {
    backgroundColor: '#ffc107',
  },
  badgeLow: {
    backgroundColor: '#28a745',
  },
  badgeAI: {
    backgroundColor: '#6c757d',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  content: {
    gap: 16,
  },
  criteriaTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  criteriaItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  criteriaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  metrics: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#007bff',
  },
  metric: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
})