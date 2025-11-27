import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useAuth } from '../../../providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Progress } from '../../../components/ui/progress';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Ionicons } from '@expo/vector-icons';
import { createApiUrl } from '../../../../infrastructure/services/api-config';

interface TabButtonProps {
  title: string;
  icon: string;
  isActive: boolean;
  onPress: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ title, icon, isActive, onPress }) => (
  <TouchableOpacity
    style={[styles.tabButton, isActive && styles.activeTabButton]}
    onPress={onPress}
  >
    <Ionicons
      name={icon as any}
      size={16}
      color={isActive ? '#3b82f6' : '#6b7280'}
    />
    <Text style={[styles.tabButtonText, isActive && styles.activeTabButtonText]}>
      {title}
    </Text>
  </TouchableOpacity>
);

const SettingsScreen = ({ navigation }: any) => {
  const { user, updateUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'subscription' | 'usage' | 'security'>('profile');
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [payments, setPayments] = useState<any[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Load payments when subscription tab is active
  useEffect(() => {
    if (activeTab === 'subscription' && user) {
      loadPayments();
    }
  }, [activeTab, user]);

  const loadPayments = async () => {
    if (!user) return;
    setLoadingPayments(true);
    try {
      const response = await fetch(
        createApiUrl(`/payments?userId=${user.id}&_sort=createdAt&_order=desc`)
      );
      if (response.ok) {
        const data = await response.json();
        setPayments(data);
      }
    } catch (error) {
      console.error('Error loading payments:', error);
    } finally {
      setLoadingPayments(false);
    }
  };

  const handleUpdateProfile = async () => {
    setLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const updatedUser = {
        ...user!,
        name: formData.name,
        email: formData.email,
      };

      // Update in localStorage (simulated)
      // In a real app, this would be handled by the auth context
      updateUser(updatedUser);

      // Simulate API call
      try {
        await fetch(createApiUrl(`/users/${user!.id}`), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: formData.name, email: formData.email }),
        });
      } catch (apiError) {
        console.warn('Failed to update user in API, but local state updated:', apiError);
      }

      Alert.alert('Éxito', 'Tu perfil ha sido actualizado exitosamente.');
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el perfil.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = () => {
    // In React Native, image upload would typically use ImagePicker
    // For now, we'll show an alert
    Alert.alert(
      'Funcionalidad próximamente',
      'La carga de imágenes estará disponible próximamente.'
    );
  };

  const handleChangePassword = async () => {
    if (formData.newPassword !== formData.confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden.');
      return;
    }

    if (formData.newPassword.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      Alert.alert('Éxito', 'Tu contraseña ha sido cambiada exitosamente.');

      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      Alert.alert('Error', 'No se pudo cambiar la contraseña.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutAllDevices = () => {
    Alert.alert(
      'Cerrar sesiones',
      '¿Estás seguro de que quieres cerrar todas las sesiones activas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesiones',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Éxito', 'Todas las sesiones han sido cerradas.');
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Eliminar cuenta',
      '¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer y todos tus datos serán eliminados permanentemente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (!user) {
              Alert.alert('Error', 'No se pudo identificar el usuario');
              return;
            }
            
            try {
              setLoading(true);
              
              // Delete user from database
              const response = await fetch(createApiUrl(`/users/${user.id}`), {
                method: 'DELETE',
              });

              if (response.ok) {
                // Also delete related data (projects, tasks, etc. that belong to this user)
                // This would be handled by cascade delete in a real backend
                
                Alert.alert(
                  'Cuenta eliminada',
                  'Tu cuenta y todos tus datos han sido eliminados permanentemente.',
                  [
                    {
                      text: 'OK',
                      onPress: () => logout(),
                    },
                  ]
                );
              } else {
                throw new Error('No se pudo eliminar la cuenta');
              }
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la cuenta. Por favor intenta nuevamente.');
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.authMessage}>Debes iniciar sesión para ver la configuración</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isPremium = user.subscription?.plan === 'premium';
  const tokensPercentage = isPremium ? 0 : ((user.subscription?.tokensUsed || 0) / (user.subscription?.tokensLimit || 100)) * 100;
  const storiesPercentage = isPremium ? 0 : ((user.subscription?.userStoriesUsed || 0) / (user.subscription?.userStoriesLimit || 10)) * 100;

  const renderProfileTab = () => (
    <ScrollView style={styles.tabContent}>
      <Card style={styles.card}>
        <CardHeader>
          <CardTitle>Información Personal</CardTitle>
          <Text style={styles.cardDescription}>Actualiza tu información de perfil y foto</Text>
        </CardHeader>
        <CardContent>
          <View style={styles.avatarSection}>
            <View style={styles.avatarContainer}>
              {user.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarText}>
                    {user.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.avatarActions}>
              <Button
                variant="outline"
                size="sm"
                onPress={handleImageUpload}
                disabled={uploadingImage}
              >
                {uploadingImage ? (
                  <ActivityIndicator size="small" color="#3b82f6" />
                ) : (
                  <>
                    <Ionicons name="camera" size={16} />
                    <Text style={styles.buttonText}>Cambiar foto</Text>
                  </>
                )}
              </Button>
              <Text style={styles.avatarHint}>JPG, PNG o GIF. Máximo 2MB.</Text>
            </View>
          </View>

          <View style={styles.formSection}>
            <View style={styles.inputGroup}>
              <Label>Nombre completo</Label>
              <Input
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Tu nombre completo"
              />
            </View>

            <View style={styles.inputGroup}>
              <Label>Email</Label>
              <Input
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                placeholder="tu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Label>Rol de Perfil</Label>
              <Input
                value={user.role || 'Usuario'}
                editable={false}
                style={styles.disabledInput}
              />
              <Text style={styles.roleHint}>
                Este es tu rol de perfil. Los roles y permisos específicos se asignan en cada proyecto.
              </Text>
            </View>

            <Button onPress={handleUpdateProfile} disabled={loading} style={styles.saveButton}>
              {loading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.saveButtonText}>Guardar cambios</Text>
              )}
            </Button>
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );

  const renderSubscriptionTab = () => (
    <ScrollView style={styles.tabContent}>
      <Card style={styles.card}>
        <CardHeader>
          <CardTitle>Plan Actual</CardTitle>
          <Text style={styles.cardDescription}>Administra tu suscripción y facturación</Text>
        </CardHeader>
        <CardContent>
          <View style={styles.planCard}>
            <View style={styles.planInfo}>
              {isPremium ? (
                <Ionicons name="star" size={40} color="#3b82f6" />
              ) : (
                <Ionicons name="flash" size={40} color="#6b7280" />
              )}
              <View style={styles.planDetails}>
                <View style={styles.planHeader}>
                  <Text style={styles.planTitle}>Plan {isPremium ? 'Premium' : 'Gratuito'}</Text>
                  <Badge variant={isPremium ? 'default' : 'secondary'}>
                    {isPremium ? 'Activo' : 'Básico'}
                  </Badge>
                </View>
                <Text style={styles.planSubtitle}>
                  {isPremium
                    ? `$12/mes • Renovación: ${new Date(user.subscription?.endDate || '').toLocaleDateString('es-ES')}`
                    : 'Sin costo • Límites aplicados'}
                </Text>
              </View>
            </View>
            <Button
              variant={isPremium ? 'outline' : 'default'}
              onPress={() => navigation.navigate('Pricing')}
            >
              <Text style={styles.planButtonText}>
                {isPremium ? 'Administrar plan' : 'Actualizar a Premium'}
              </Text>
            </Button>
          </View>

          {isPremium && (
            <View style={styles.benefitsSection}>
              <Text style={styles.benefitsTitle}>Beneficios Premium</Text>
              <View style={styles.benefitsList}>
                <View style={styles.benefitItem}>
                  <View style={styles.benefitDot} />
                  <Text style={styles.benefitText}>Tokens IA ilimitados</Text>
                </View>
                <View style={styles.benefitItem}>
                  <View style={styles.benefitDot} />
                  <Text style={styles.benefitText}>User stories ilimitadas</Text>
                </View>
                <View style={styles.benefitItem}>
                  <View style={styles.benefitDot} />
                  <Text style={styles.benefitText}>Dashboards predictivos con ML</Text>
                </View>
                <View style={styles.benefitItem}>
                  <View style={styles.benefitDot} />
                  <Text style={styles.benefitText}>Soporte prioritario 24/7</Text>
                </View>
              </View>
            </View>
          )}

          {!isPremium && (
            <View style={styles.upgradeCard}>
              <Text style={styles.upgradeTitle}>Desbloquea todo el potencial de Manage Wize</Text>
              <Text style={styles.upgradeText}>
                Actualiza a Premium y obtén acceso ilimitado a todas las funciones de IA, dashboards predictivos y soporte prioritario.
              </Text>
              <Button size="sm" onPress={() => navigation.navigate('Pricing')}>
                <Text style={styles.upgradeButtonText}>Ver planes</Text>
              </Button>
            </View>
          )}
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card style={styles.card}>
        <CardHeader>
          <CardTitle>Historial de Pagos</CardTitle>
          <Text style={styles.cardDescription}>Revisa tus transacciones y descarga comprobantes</Text>
        </CardHeader>
        <CardContent>
          {loadingPayments ? (
            <View style={styles.loadingPayments}>
              <ActivityIndicator size="small" color="#3b82f6" />
              <Text style={styles.loadingText}>Cargando pagos...</Text>
            </View>
          ) : payments.length === 0 ? (
            <View style={styles.noPayments}>
              <Ionicons name="receipt-outline" size={48} color="#d1d5db" />
              <Text style={styles.noPaymentsText}>No hay pagos registrados</Text>
              <Text style={styles.noPaymentsSubtext}>
                Los pagos aparecerán aquí cuando realices una compra
              </Text>
            </View>
          ) : (
            <View style={styles.paymentsTable}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderText, { flex: 2 }]}>Fecha</Text>
                <Text style={[styles.tableHeaderText, { flex: 2 }]}>Descripción</Text>
                <Text style={[styles.tableHeaderText, { flex: 1 }]}>Monto</Text>
                <Text style={[styles.tableHeaderText, { flex: 1 }]}>Estado</Text>
                <Text style={[styles.tableHeaderText, { flex: 1 }]}>Acción</Text>
              </View>
              {payments.map((payment) => (
                <View key={payment.id} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { flex: 2 }]}>
                    {new Date(payment.createdAt).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                  <Text style={[styles.tableCell, { flex: 2 }]} numberOfLines={2}>
                    {payment.description}
                  </Text>
                  <Text style={[styles.tableCell, { flex: 1 }]}>
                    ${payment.amount.toFixed(2)}
                  </Text>
                  <View style={[styles.tableCell, { flex: 1 }]}>
                    <Badge
                      variant={
                        payment.status === 'completed'
                          ? 'default'
                          : payment.status === 'pending'
                          ? 'secondary'
                          : 'destructive'
                      }
                    >
                      {payment.status === 'completed'
                        ? 'Completado'
                        : payment.status === 'pending'
                        ? 'Pendiente'
                        : 'Fallido'}
                    </Badge>
                  </View>
                  <View style={[styles.tableCell, { flex: 1 }]}>
                    {payment.status === 'completed' && payment.invoiceUrl && (
                      <TouchableOpacity
                        style={styles.downloadButton}
                        onPress={() =>
                          Alert.alert(
                            'Descargar Comprobante',
                            `Comprobante: ${payment.transactionId}`
                          )
                        }
                      >
                        <Ionicons name="download-outline" size={18} color="#3b82f6" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}

          <Button
            variant="outline"
            size="sm"
            style={styles.loadMoreButton}
            onPress={async () => {
              if (!user) return;
              setLoadingPayments(true);
              try {
                const response = await fetch(
                  createApiUrl(`/payments?userId=${user.id}&_sort=createdAt&_order=desc`)
                );
                if (response.ok) {
                  const data = await response.json();
                  setPayments(data);
                }
              } catch (error) {
                console.error('Error loading payments:', error);
              } finally {
                setLoadingPayments(false);
              }
            }}
          >
            <Ionicons name="refresh-outline" size={16} color="#3b82f6" />
            <Text style={styles.loadMoreText}>Actualizar</Text>
          </Button>
        </CardContent>
      </Card>
    </ScrollView>
  );

  const renderUsageTab = () => (
    <ScrollView style={styles.tabContent}>
      <Card style={styles.card}>
        <CardHeader>
          <CardTitle>Uso de Recursos</CardTitle>
          <Text style={styles.cardDescription}>Monitorea tu consumo de tokens IA y user stories</Text>
        </CardHeader>
        <CardContent>
          <View style={styles.usageSection}>
            <View style={styles.usageItem}>
              <View style={styles.usageHeader}>
                <Label>Tokens IA</Label>
                <Text style={styles.usageValue}>
                  {isPremium ? (
                    <Badge variant="outline">Ilimitado</Badge>
                  ) : (
                    `${user.subscription?.tokensUsed || 0} / ${user.subscription?.tokensLimit || 100}`
                  )}
                </Text>
              </View>
              {!isPremium && (
                <>
                  <Progress value={tokensPercentage} style={styles.progressBar} />
                  {tokensPercentage >= 80 && (
                    <Text style={styles.warningText}>
                      Estás cerca del límite. Considera actualizar a Premium.
                    </Text>
                  )}
                </>
              )}
            </View>

            <View style={styles.usageItem}>
              <View style={styles.usageHeader}>
                <Label>User Stories</Label>
                <Text style={styles.usageValue}>
                  {isPremium ? (
                    <Badge variant="outline">Ilimitado</Badge>
                  ) : (
                    `${user.subscription?.userStoriesUsed || 0} / ${user.subscription?.userStoriesLimit || 10}`
                  )}
                </Text>
              </View>
              {!isPremium && (
                <>
                  <Progress value={storiesPercentage} style={styles.progressBar} />
                  {storiesPercentage >= 80 && (
                    <Text style={styles.warningText}>
                      Estás cerca del límite. Considera actualizar a Premium.
                    </Text>
                  )}
                </>
              )}
            </View>
          </View>

          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>Historial de Uso (últimos 7 días)</Text>
            <View style={styles.historyList}>
              {[
                { date: 'Hoy', tokens: 15, stories: 2 },
                { date: 'Ayer', tokens: 23, stories: 3 },
                { date: 'Hace 2 días', tokens: 18, stories: 1 },
                { date: 'Hace 3 días', tokens: 12, stories: 2 },
                { date: 'Hace 4 días', tokens: 20, stories: 1 },
              ].map((day, index) => (
                <View key={index} style={styles.historyItem}>
                  <Text style={styles.historyDate}>{day.date}</Text>
                  <View style={styles.historyValues}>
                    <Text style={styles.historyValue}>{day.tokens} tokens</Text>
                    <Text style={styles.historySeparator}>•</Text>
                    <Text style={styles.historyValue}>{day.stories} stories</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );

  const renderSecurityTab = () => (
    <ScrollView style={styles.tabContent}>
      <Card style={styles.card}>
        <CardHeader>
          <CardTitle>Cambiar Contraseña</CardTitle>
          <Text style={styles.cardDescription}>Actualiza tu contraseña para mantener tu cuenta segura</Text>
        </CardHeader>
        <CardContent>
          <View style={styles.formSection}>
            <View style={styles.inputGroup}>
              <Label>Contraseña actual</Label>
              <Input
                value={formData.currentPassword}
                onChangeText={(text) => setFormData({ ...formData, currentPassword: text })}
                placeholder="Tu contraseña actual"
                secureTextEntry
              />
            </View>

            <View style={styles.inputGroup}>
              <Label>Nueva contraseña</Label>
              <Input
                value={formData.newPassword}
                onChangeText={(text) => setFormData({ ...formData, newPassword: text })}
                placeholder="Nueva contraseña"
                secureTextEntry
              />
            </View>

            <View style={styles.inputGroup}>
              <Label>Confirmar nueva contraseña</Label>
              <Input
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                placeholder="Confirma la nueva contraseña"
                secureTextEntry
              />
            </View>

            <Button onPress={handleChangePassword} disabled={loading}>
              {loading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.buttonText}>Cambiar contraseña</Text>
              )}
            </Button>
          </View>
        </CardContent>
      </Card>

      <Card style={styles.card}>
        <CardHeader>
          <CardTitle style={styles.dangerTitle}>Zona de Peligro</CardTitle>
          <Text style={styles.cardDescription}>Acciones irreversibles en tu cuenta</Text>
        </CardHeader>
        <CardContent>
          <View style={styles.dangerActions}>
            <View style={styles.dangerItem}>
              <View style={styles.dangerInfo}>
                <Text style={styles.dangerTitleText}>Cerrar sesión en todos los dispositivos</Text>
                <Text style={styles.dangerDescription}>Cierra todas las sesiones activas excepto esta</Text>
              </View>
              <Button variant="destructive" size="sm" onPress={handleLogoutAllDevices}>
                <Text style={styles.dangerButtonText}>Cerrar sesiones</Text>
              </Button>
            </View>

            <View style={styles.dangerItem}>
              <View style={styles.dangerInfo}>
                <Text style={styles.dangerTitleText}>Eliminar cuenta</Text>
                <Text style={styles.dangerDescription}>Elimina permanentemente tu cuenta y todos tus datos</Text>
              </View>
              <Button variant="destructive" size="sm" onPress={handleDeleteAccount}>
                <Text style={styles.dangerButtonText}>Eliminar cuenta</Text>
              </Button>
            </View>
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Configuración</Text>
          <Text style={styles.headerSubtitle}>Administra tu cuenta, suscripción y preferencias</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TabButton
            title="Perfil"
            icon="person-outline"
            isActive={activeTab === 'profile'}
            onPress={() => setActiveTab('profile')}
          />
          <TabButton
            title="Suscripción"
            icon="card-outline"
            isActive={activeTab === 'subscription'}
            onPress={() => setActiveTab('subscription')}
          />
          <TabButton
            title="Uso"
            icon="trending-up-outline"
            isActive={activeTab === 'usage'}
            onPress={() => setActiveTab('usage')}
          />
          <TabButton
            title="Seguridad"
            icon="shield-outline"
            isActive={activeTab === 'security'}
            onPress={() => setActiveTab('security')}
          />
        </View>

        {/* Tab Content */}
        {activeTab === 'profile' && renderProfileTab()}
        {activeTab === 'subscription' && renderSubscriptionTab()}
        {activeTab === 'usage' && renderUsageTab()}
        {activeTab === 'security' && renderSecurityTab()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  authMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  activeTabButton: {
    backgroundColor: '#eff6ff',
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
    marginLeft: 4,
  },
  activeTabButtonText: {
    color: '#3b82f6',
  },
  tabContent: {
    flex: 1,
  },
  card: {
    marginBottom: 16,
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarFallback: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  avatarActions: {
    flex: 1,
  },
  avatarHint: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  formSection: {
    gap: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  disabledInput: {
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
  },
  roleHint: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  saveButton: {
    marginTop: 8,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    marginBottom: 24,
  },
  planInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  planDetails: {
    marginLeft: 16,
    flex: 1,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  planTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginRight: 8,
  },
  planSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  planButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  benefitsSection: {
    marginTop: 16,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  benefitsList: {
    gap: 8,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3b82f6',
    marginRight: 8,
  },
  benefitText: {
    fontSize: 14,
    color: '#4b5563',
  },
  upgradeCard: {
    padding: 16,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    borderRadius: 8,
  },
  upgradeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1d4ed8',
    marginBottom: 8,
  },
  upgradeText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  upgradeButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  usageSection: {
    gap: 24,
    marginBottom: 24,
  },
  usageItem: {
    gap: 8,
  },
  usageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  usageValue: {
    fontSize: 14,
    color: '#6b7280',
  },
  progressBar: {
    height: 8,
  },
  warningText: {
    fontSize: 12,
    color: '#f59e0b',
  },
  historySection: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  historyList: {
    gap: 12,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyDate: {
    fontSize: 14,
    color: '#6b7280',
  },
  historyValues: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyValue: {
    fontSize: 14,
    color: '#374151',
  },
  historySeparator: {
    fontSize: 14,
    color: '#9ca3af',
    marginHorizontal: 8,
  },
  dangerTitle: {
    color: '#dc2626',
  },
  dangerActions: {
    gap: 16,
  },
  dangerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
  },
  dangerInfo: {
    flex: 1,
  },
  dangerTitleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#dc2626',
    marginBottom: 4,
  },
  dangerDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  dangerButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  loadingPayments: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  noPayments: {
    alignItems: 'center',
    padding: 32,
  },
  noPaymentsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
  },
  noPaymentsSubtext: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  paymentsTable: {
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 2,
    borderBottomColor: '#e5e7eb',
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tableCell: {
    fontSize: 14,
    color: '#374151',
    justifyContent: 'center',
  },
  downloadButton: {
    padding: 4,
  },
  loadMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  loadMoreText: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
  },
});

export default SettingsScreen;