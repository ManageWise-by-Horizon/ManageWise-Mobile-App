import React, { useState } from "react"
import { View, Text, TextInput, Modal, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, FlatList } from "react-native"
import { Picker } from "@react-native-picker/picker"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../../providers/AuthProvider"
import { useToast } from "../../hooks/use-toast"
import { createApiUrl } from "../../../infrastructure/services/api-config"
import { apiRequestJson } from "../../../infrastructure/services/api-config"

interface CreateUserStoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  backlogId: string
  projectId: string
  onStoryCreated: () => void
}

export function CreateUserStoryDialog({
  open,
  onOpenChange,
  backlogId,
  projectId,
  onStoryCreated,
}: CreateUserStoryDialogProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<"high" | "medium" | "low">("medium")
  const [storyPoints, setStoryPoints] = useState("5")
  const [acceptanceCriteria, setAcceptanceCriteria] = useState<string[]>([""])

  const handleSubmit = async () => {
    setIsLoading(true)

    try {
      const newStory = {
        title,
        description,
        acceptanceCriteria: acceptanceCriteria.filter((c) => c.trim() !== ""),
        priority,
        storyPoints: Number.parseInt(storyPoints),
        status: "todo",
        projectId,
        createdBy: user?.id,
        createdAt: new Date().toISOString(),
        aiGenerated: false,
      }

      const createdStory: any = await apiRequestJson(createApiUrl('/userStories'), {
        method: "POST",
        body: JSON.stringify(newStory),
      })

      // Update backlog items
      const backlog: any = await apiRequestJson(createApiUrl(`/backlogs/${backlogId}`))
      await apiRequestJson(createApiUrl(`/backlogs/${backlogId}`), {
        method: "PATCH",
        body: JSON.stringify({
          items: [...backlog.items, createdStory.id],
        }),
      })

      toast({
        title: "User Story creada",
        description: "La user story ha sido creada exitosamente",
      })

      resetForm()
      onOpenChange(false)
      onStoryCreated()
    } catch (error) {
      console.error("Error creating user story:", error)
      toast({
        title: "Error",
        description: "No se pudo crear la user story",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setTitle("")
    setDescription("")
    setPriority("medium")
    setStoryPoints("5")
    setAcceptanceCriteria([""])
  }

  const addCriteria = () => {
    setAcceptanceCriteria([...acceptanceCriteria, ""])
  }

  const removeCriteria = (index: number) => {
    setAcceptanceCriteria(acceptanceCriteria.filter((_, i) => i !== index))
  }

  const updateCriteria = (index: number, value: string) => {
    const updated = [...acceptanceCriteria]
    updated[index] = value
    setAcceptanceCriteria(updated)
  }

  const renderCriteriaItem = ({ item, index }: { item: string; index: number }) => (
    <View key={index} style={styles.criteriaItem}>
      <TextInput
        style={styles.criteriaInput}
        placeholder={`Criterio ${index + 1}`}
        value={item}
        onChangeText={(value) => updateCriteria(index, value)}
      />
      {acceptanceCriteria.length > 1 && (
        <TouchableOpacity onPress={() => removeCriteria(index)} style={styles.removeButton}>
          <Ionicons name="close" size={20} color="#dc3545" />
        </TouchableOpacity>
      )}
    </View>
  )

  return (
    <Modal visible={open} animationType="slide" transparent={true} onRequestClose={() => onOpenChange(false)}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Crear User Story</Text>
              <Text style={styles.description}>Crea una nueva user story manualmente</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>Título</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Autenticación de usuarios"
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Descripción (Como/Quiero/Para)</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Como usuario, quiero poder registrarme e iniciar sesión para acceder a mi cuenta"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.field, styles.half]}>
                  <Text style={styles.label}>Prioridad</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={priority}
                      onValueChange={(itemValue) => setPriority(itemValue)}
                      style={styles.picker}
                    >
                      <Picker.Item label="Alta" value="high" />
                      <Picker.Item label="Media" value="medium" />
                      <Picker.Item label="Baja" value="low" />
                    </Picker>
                  </View>
                </View>

                <View style={[styles.field, styles.half]}>
                  <Text style={styles.label}>Story Points</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={storyPoints}
                      onValueChange={(itemValue) => setStoryPoints(itemValue)}
                      style={styles.picker}
                    >
                      <Picker.Item label="1" value="1" />
                      <Picker.Item label="2" value="2" />
                      <Picker.Item label="3" value="3" />
                      <Picker.Item label="5" value="5" />
                      <Picker.Item label="8" value="8" />
                      <Picker.Item label="13" value="13" />
                      <Picker.Item label="21" value="21" />
                    </Picker>
                  </View>
                </View>
              </View>

              <View style={styles.field}>
                <View style={styles.criteriaHeader}>
                  <Text style={styles.label}>Criterios de Aceptación</Text>
                  <TouchableOpacity onPress={addCriteria} style={styles.addButton}>
                    <Ionicons name="add" size={16} color="#007bff" />
                    <Text style={styles.addButtonText}>Agregar</Text>
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={acceptanceCriteria}
                  renderItem={renderCriteriaItem}
                  keyExtractor={(item, index) => index.toString()}
                  scrollEnabled={false}
                />
              </View>
            </View>

            <View style={styles.footer}>
              <TouchableOpacity onPress={() => onOpenChange(false)} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSubmit} disabled={isLoading} style={[styles.createButton, isLoading && styles.buttonDisabled]}>
                {isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.createButtonText}>Crear User Story</Text>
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
    maxHeight: '90%',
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
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  half: {
    flex: 1,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
  },
  picker: {
    height: 50,
  },
  criteriaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#007bff',
    marginLeft: 4,
  },
  criteriaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  criteriaInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
    marginRight: 8,
  },
  removeButton: {
    padding: 8,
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
  createButton: {
    flex: 1,
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
  },
})