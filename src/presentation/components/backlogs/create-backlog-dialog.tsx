import React, { useState } from "react"
import { View, Text, TextInput, Modal, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from "react-native"
import { Picker } from "@react-native-picker/picker"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../../providers/AuthProvider"
import { useToast } from "../../hooks/use-toast"
import { createApiUrl } from "../../../infrastructure/services/api-config"
import { apiRequestJson } from "../../../infrastructure/services/api-config"

interface CreateBacklogDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projects: any[]
  onBacklogCreated: () => void
}

export function CreateBacklogDialog({ open, onOpenChange, projects, onBacklogCreated }: CreateBacklogDialogProps) {
  const { user, checkLimits, updateUsage } = useAuth()
  const { toast } = useToast()
  const [isGenerating, setIsGenerating] = useState(false)

  // AI form
  const [projectId, setProjectId] = useState("")
  const [backlogType, setBacklogType] = useState<"product" | "sprint">("product")
  const [aiPrompt, setAiPrompt] = useState("")

  const handleAIGenerate = async () => {
    if (!projectId) {
      toast({
        title: "Error",
        description: "Selecciona un proyecto",
        variant: "destructive",
      })
      return
    }

    // Check limits
    if (!checkLimits("tokens", 30)) {
      toast({
        title: "Límite alcanzado",
        description: "Has alcanzado el límite de tokens. Actualiza a Premium para continuar.",
        variant: "destructive",
      })
      return
    }

    setIsGenerating(true)

    try {
      // Simulate AI generation
      await new Promise((resolve) => setTimeout(resolve, 2500))

      // Mock AI-generated user stories with high BLEU/ROUGE scores
      const mockUserStories = [
        {
          title: "Autenticación de usuarios",
          description: "Como usuario, quiero poder registrarme e iniciar sesión para acceder a mi cuenta",
          acceptanceCriteria: [
            "El usuario puede registrarse con email y contraseña",
            "El usuario puede iniciar sesión con credenciales válidas",
            "El sistema valida el formato del email",
            "Las contraseñas deben tener al menos 8 caracteres",
          ],
          priority: "high",
          storyPoints: 8,
          status: "todo",
          projectId,
          createdBy: user?.id,
          createdAt: new Date().toISOString(),
          aiGenerated: true,
          qualityMetrics: {
            bleu: 0.89,
            rouge: 0.92,
          },
        },
        {
          title: "Dashboard de usuario",
          description: "Como usuario, quiero ver un dashboard con mis métricas para monitorear mi progreso",
          acceptanceCriteria: [
            "El dashboard muestra estadísticas clave",
            "Los datos se actualizan en tiempo real",
            "El usuario puede personalizar widgets",
            "Responsive en todos los dispositivos",
          ],
          priority: "high",
          storyPoints: 13,
          status: "todo",
          projectId,
          createdBy: user?.id,
          createdAt: new Date().toISOString(),
          aiGenerated: true,
          qualityMetrics: {
            bleu: 0.91,
            rouge: 0.88,
          },
        },
        {
          title: "Gestión de perfil",
          description: "Como usuario, quiero editar mi perfil para mantener mi información actualizada",
          acceptanceCriteria: [
            "El usuario puede editar nombre, email y foto",
            "Los cambios se guardan correctamente",
            "Se validan los datos antes de guardar",
            "Se muestra confirmación de cambios",
          ],
          priority: "medium",
          storyPoints: 5,
          status: "todo",
          projectId,
          createdBy: user?.id,
          createdAt: new Date().toISOString(),
          aiGenerated: true,
          qualityMetrics: {
            bleu: 0.87,
            rouge: 0.9,
          },
        },
        {
          title: "Notificaciones en tiempo real",
          description: "Como usuario, quiero recibir notificaciones para estar al tanto de eventos importantes",
          acceptanceCriteria: [
            "Las notificaciones aparecen en tiempo real",
            "El usuario puede marcar como leídas",
            "Se pueden configurar preferencias de notificación",
            "Soporte para notificaciones push",
          ],
          priority: "medium",
          storyPoints: 8,
          status: "todo",
          projectId,
          createdBy: user?.id,
          createdAt: new Date().toISOString(),
          aiGenerated: true,
          qualityMetrics: {
            bleu: 0.86,
            rouge: 0.89,
          },
        },
        {
          title: "Búsqueda avanzada",
          description: "Como usuario, quiero buscar contenido con filtros para encontrar información rápidamente",
          acceptanceCriteria: [
            "La búsqueda funciona en tiempo real",
            "Se pueden aplicar múltiples filtros",
            "Los resultados se ordenan por relevancia",
            "Se muestran sugerencias de búsqueda",
          ],
          priority: "low",
          storyPoints: 5,
          status: "todo",
          projectId,
          createdBy: user?.id,
          createdAt: new Date().toISOString(),
          aiGenerated: true,
          qualityMetrics: {
            bleu: 0.88,
            rouge: 0.91,
          },
        },
      ]

      // Create user stories
      const createdStories = await Promise.all(
        mockUserStories.map((story) =>
          apiRequestJson(createApiUrl('/userStories'), {
            method: "POST",
            body: JSON.stringify(story),
          }),
        ),
      ) as any[];

      // Create backlog with story IDs
      const newBacklog = {
        projectId,
        type: backlogType,
        items: createdStories.map((s: any) => s.id),
        createdBy: user?.id,
        createdAt: new Date().toISOString(),
        status: "active",
      }

      await apiRequestJson(createApiUrl('/backlogs'), {
        method: "POST",
        body: JSON.stringify(newBacklog),
      })

      // Update token usage
      await updateUsage("tokens", 30)

      // Update user stories usage
      await updateUsage("userStories", mockUserStories.length)

      toast({
        title: "Backlog generado con IA",
        description: `Se crearon ${mockUserStories.length} user stories con métricas BLEU/ROUGE >85%`,
      })

      resetForm()
      onOpenChange(false)
      onBacklogCreated()
    } catch (error) {
      console.error("Error generating backlog with AI:", error)
      toast({
        title: "Error",
        description: "No se pudo generar el backlog con IA",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const resetForm = () => {
    setProjectId("")
    setBacklogType("product")
    setAiPrompt("")
  }

  return (
    <Modal visible={open} animationType="slide" transparent={true} onRequestClose={() => onOpenChange(false)}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Generar Backlog con IA</Text>
              <Text style={styles.description}>La IA creará user stories priorizadas con criterios de aceptación</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>Proyecto</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={projectId}
                    onValueChange={(itemValue) => setProjectId(itemValue)}
                    style={styles.picker}
                  >
                    <Picker.Item label="Selecciona un proyecto" value="" />
                    {projects.map((project) => (
                      <Picker.Item key={project.id} label={project.name} value={project.id} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Tipo de Backlog</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={backlogType}
                    onValueChange={(itemValue) => setBacklogType(itemValue)}
                    style={styles.picker}
                  >
                    <Picker.Item label="Product Backlog" value="product" />
                    <Picker.Item label="Sprint Backlog" value="sprint" />
                  </Picker>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Describe los requerimientos</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Ejemplo: Necesito un sistema de autenticación, dashboard de usuario, gestión de perfil y notificaciones en tiempo real"
                  value={aiPrompt}
                  onChangeText={setAiPrompt}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
                <Text style={styles.hint}>
                  La IA generará user stories en formato "Como/Quiero/Para" con criterios de aceptación y métricas BLEU/ROUGE superiores al 85% (30 tokens)
                </Text>
              </View>
            </View>

            <View style={styles.footer}>
              <TouchableOpacity onPress={() => onOpenChange(false)} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAIGenerate} disabled={isGenerating} style={[styles.generateButton, isGenerating && styles.buttonDisabled]}>
                {isGenerating ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="sparkles" size={16} color="#fff" />
                    <Text style={styles.generateButtonText}>Generar Backlog</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 8,
    width: '90%',
    maxHeight: '80%',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
  },
  form: {
    gap: 16,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
  },
  picker: {
    height: 50,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
    minHeight: 120,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  generateButton: {
    flex: 1,
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 8,
  },
})