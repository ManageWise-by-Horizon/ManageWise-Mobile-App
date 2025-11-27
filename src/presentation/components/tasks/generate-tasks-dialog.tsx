import React, { useState } from "react"
import { View, Text, StyleSheet, TextInput, Alert, ScrollView, TouchableOpacity } from "react-native"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog"
import { Button } from "../ui/button"
import { Label } from "../ui/label"
import { Ionicons } from "@expo/vector-icons"
import { createApiUrl } from "../../../infrastructure/services/api-config"
import { apiRequestJson } from "../../../infrastructure/services/api-config"
import { useAuth } from "../../providers/AuthProvider"

interface GenerateTasksDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userStoryId: string
  userStoryTitle: string
  projectId: string
  onTasksCreated: () => void
}

export function GenerateTasksDialog({
  open,
  onOpenChange,
  userStoryId,
  userStoryTitle,
  projectId,
  onTasksCreated,
}: GenerateTasksDialogProps) {
  const { user, updateUsage } = useAuth()
  const [generating, setGenerating] = useState(false)
  const [additionalContext, setAdditionalContext] = useState("")

  const handleGenerateTasks = async () => {
    if (!user) return

    // Check token limits for free users
    if (user.subscription?.plan !== 'premium') {
      const tokensUsed = user.subscription?.tokensUsed || 0
      const tokensLimit = user.subscription?.tokensLimit || 100
      
      if (tokensUsed >= tokensLimit) {
        Alert.alert(
          'Límite alcanzado',
          'Has alcanzado el límite de tokens de IA. Actualiza a Premium para continuar.',
          [{ text: 'Ver Planes', onPress: () => {} }, { text: 'Cancelar', style: 'cancel' }]
        )
        return
      }
    }

    setGenerating(true)

    try {
      // Simulate AI generation delay
      await new Promise((resolve) => setTimeout(resolve, 2500))

      // Mock AI-generated tasks based on user story
      const generatedTasks = generateMockTasks(userStoryTitle, additionalContext)

      // Create tasks in database
      const createdTasks = await Promise.all(
        generatedTasks.map(async (task) => {
          const taskData = {
            ...task,
            projectId,
            userStoryId,
            status: 'todo',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
          
          return await apiRequestJson(createApiUrl('/tasks'), {
            method: 'POST',
            body: JSON.stringify(taskData),
          })
        })
      )

      // Update token usage
      await updateUsage('tokens', 25) // Cost of task generation

      Alert.alert(
        'Tareas generadas',
        `Se han generado ${createdTasks.length} tareas exitosamente.`,
        [
          {
            text: 'OK',
            onPress: () => {
              onTasksCreated()
              onOpenChange(false)
              setAdditionalContext('')
            },
          },
        ]
      )
    } catch (error) {
      console.error('Error generating tasks:', error)
      Alert.alert('Error', 'No se pudieron generar las tareas. Intenta nuevamente.')
    } finally {
      setGenerating(false)
    }
  }

  const generateMockTasks = (storyTitle: string, context: string) => {
    // Simple AI simulation - in production, this would call Gemini API
    const baseTasks = [
      {
        title: `Diseñar interfaz para ${storyTitle}`,
        description: `Crear wireframes y mockups para la interfaz de usuario de ${storyTitle}. ${context}`,
        priority: 'high',
        estimatedHours: 4,
        aiGenerated: true,
      },
      {
        title: `Implementar backend para ${storyTitle}`,
        description: `Desarrollar los endpoints de API necesarios y la lógica de negocio para ${storyTitle}. ${context}`,
        priority: 'high',
        estimatedHours: 8,
        aiGenerated: true,
      },
      {
        title: `Implementar frontend para ${storyTitle}`,
        description: `Desarrollar los componentes de React Native y la integración con la API para ${storyTitle}. ${context}`,
        priority: 'medium',
        estimatedHours: 6,
        aiGenerated: true,
      },
      {
        title: `Escribir pruebas unitarias para ${storyTitle}`,
        description: `Crear pruebas unitarias para la lógica de negocio y componentes de ${storyTitle}. ${context}`,
        priority: 'medium',
        estimatedHours: 3,
        aiGenerated: true,
      },
      {
        title: `Realizar code review de ${storyTitle}`,
        description: `Revisar el código implementado para ${storyTitle} y asegurar calidad. ${context}`,
        priority: 'low',
        estimatedHours: 2,
        aiGenerated: true,
      },
    ]

    return baseTasks
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent style={styles.dialogContent}>
        <DialogHeader>
          <DialogTitle>Generar Tareas con IA</DialogTitle>
          <DialogDescription>
            La IA generará tareas detalladas basadas en la user story: "{userStoryTitle}"
          </DialogDescription>
        </DialogHeader>

        <ScrollView style={styles.form}>
          <View style={styles.infoBox}>
            <Ionicons name="information-circle-outline" size={20} color="#3b82f6" />
            <Text style={styles.infoText}>
              La IA descompondrá la user story en tareas específicas que incluyen diseño, desarrollo, pruebas y revisión.
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Label style={styles.label}>Contexto adicional (opcional)</Label>
            <TextInput
              value={additionalContext}
              onChangeText={setAdditionalContext}
              placeholder="Ej: Usar Material Design, integrar con API REST existente..."
              multiline
              numberOfLines={4}
              style={styles.textArea}
            />
            <Text style={styles.hint}>
              Proporciona detalles específicos sobre tecnologías, frameworks o restricciones
            </Text>
          </View>

          <View style={styles.estimateBox}>
            <View style={styles.estimateHeader}>
              <Ionicons name="flash" size={20} color="#f59e0b" />
              <Text style={styles.estimateTitle}>Estimación</Text>
            </View>
            <View style={styles.estimateRow}>
              <Text style={styles.estimateLabel}>Tareas a generar:</Text>
              <Text style={styles.estimateValue}>~5 tareas</Text>
            </View>
            <View style={styles.estimateRow}>
              <Text style={styles.estimateLabel}>Tokens de IA:</Text>
              <Text style={styles.estimateValue}>25 tokens</Text>
            </View>
            <View style={styles.estimateRow}>
              <Text style={styles.estimateLabel}>Tiempo estimado:</Text>
              <Text style={styles.estimateValue}>~23 horas</Text>
            </View>
          </View>

          <View style={styles.featuresBox}>
            <Text style={styles.featuresTitle}>Las tareas incluirán:</Text>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color="#10b981" />
              <Text style={styles.featureText}>Diseño de interfaz</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color="#10b981" />
              <Text style={styles.featureText}>Implementación backend</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color="#10b981" />
              <Text style={styles.featureText}>Implementación frontend</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color="#10b981" />
              <Text style={styles.featureText}>Pruebas unitarias</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={16} color="#10b981" />
              <Text style={styles.featureText}>Code review</Text>
            </View>
          </View>
        </ScrollView>

        <DialogFooter style={styles.footer}>
          <Button
            variant="outline"
            onPress={() => {
              onOpenChange(false)
              setAdditionalContext('')
            }}
            disabled={generating}
          >
            <Text style={styles.cancelText}>Cancelar</Text>
          </Button>
          <Button onPress={handleGenerateTasks} disabled={generating} style={styles.generateButton}>
            {generating ? (
              <>
                <Ionicons name="hourglass-outline" size={16} color="#ffffff" />
                <Text style={styles.generateText}>Generando...</Text>
              </>
            ) : (
              <>
                <Ionicons name="sparkles" size={16} color="#ffffff" />
                <Text style={styles.generateText}>Generar Tareas</Text>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const styles = StyleSheet.create({
  dialogContent: {
    maxHeight: '90%',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
  },
  form: {
    marginTop: 16,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#eff6ff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: '#3b82f6',
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#1e40af',
    marginLeft: 8,
    lineHeight: 18,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  estimateBox: {
    backgroundColor: '#fef3c7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  estimateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  estimateTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
    marginLeft: 8,
  },
  estimateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  estimateLabel: {
    fontSize: 13,
    color: '#78350f',
  },
  estimateValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#92400e',
  },
  featuresBox: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
  },
  featuresTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  featureText: {
    fontSize: 13,
    color: '#6b7280',
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 16,
  },
  cancelText: {
    fontSize: 14,
    color: '#6b7280',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#3b82f6',
  },
  generateText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '500',
  },
})
