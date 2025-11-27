import { cleanupOrphanedData } from "../../../application/data-enrichment.service"
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native"
import { useState } from "react"
import { useToast } from "../../hooks/use-toast"
import { Ionicons } from "@expo/vector-icons"
import { createApiUrl } from "../../../infrastructure/services/api-config"

interface CleanupResult {
  success: boolean;
  cleaned: {
    backlogs: number;
    userStories: number;
    tasks: number;
    sprints: number;
    meetings: number;
  };
  errors: any[];
}

export function DatabaseCleanupWidget() {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [lastResult, setLastResult] = useState<CleanupResult | null>(null)

  const handleCleanup = async () => {
    setIsLoading(true)
    try {
      const result = await cleanupOrphanedData(createApiUrl(""))
      setLastResult(result)

      const totalCleaned = (Object.values(result.cleaned) as number[]).reduce((sum, count) => sum + count, 0)

      if (result.success && totalCleaned > 0) {
        toast({
          title: "Limpieza completada",
          description: `Se eliminaron ${totalCleaned} elementos huérfanos`,
        })
      } else if (result.success && totalCleaned === 0) {
        toast({
          title: "Base de datos limpia",
          description: "No se encontraron elementos huérfanos",
        })
      } else {
        toast({
          title: "Limpieza con errores",
          description: `Se limpiaron ${totalCleaned} elementos, pero hubo ${result.errors.length} errores`,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo completar la limpieza",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getTotalCleaned = (result: CleanupResult) => {
    return Object.values(result.cleaned).reduce((sum, count) => sum + count, 0)
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Ionicons name="trash" size={20} color="#000" />
          <Text style={styles.title}>Limpieza de Base de Datos</Text>
        </View>
        <Text style={styles.description}>
          Elimina datos huérfanos que no están asociados a ningún proyecto activo
        </Text>
      </View>
      <View style={styles.content}>
        <TouchableOpacity
          onPress={handleCleanup}
          disabled={isLoading}
          style={[styles.button, isLoading && styles.buttonDisabled]}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {isLoading ? "Limpiando..." : "Ejecutar Limpieza"}
            </Text>
          )}
        </TouchableOpacity>

        {lastResult && (
          <View style={styles.result}>
            <View style={styles.status}>
              {lastResult.success ? (
                <Ionicons name="checkmark-circle" size={16} color="green" />
              ) : (
                <Ionicons name="warning" size={16} color="orange" />
              )}
              <Text style={styles.statusText}>
                {lastResult.success ? "Completado" : "Con advertencias"}
              </Text>
            </View>

            <View style={styles.details}>
              <Text style={styles.detailText}>Total eliminado: {getTotalCleaned(lastResult)}</Text>
              {Object.entries(lastResult.cleaned).map(([entity, count]) => (
                count > 0 && (
                  <Text key={entity} style={styles.detailItem}>
                    • {entity}: {count}
                  </Text>
                )
              ))}
              {lastResult.errors.length > 0 && (
                <Text style={styles.errorText}>
                  Errores: {lastResult.errors.length}
                </Text>
              )}
            </View>
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
  },
  content: {
    gap: 16,
  },
  button: {
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  result: {
    gap: 8,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  details: {
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: '#666',
  },
  detailItem: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  errorText: {
    fontSize: 12,
    color: 'red',
  },
})