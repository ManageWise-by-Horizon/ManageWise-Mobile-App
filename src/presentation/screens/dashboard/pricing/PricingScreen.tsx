import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../../providers/AuthProvider';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Ionicons } from '@expo/vector-icons';
import { createApiUrl } from '../../../../infrastructure/services/api-config';

interface Plan {
  id: 'free' | 'premium';
  name: string;
  price: number;
  period: string;
  description: string;
  icon: string;
  popular?: boolean;
  features: string[];
  limitations: string[];
}

const PricingScreen = ({ navigation }: any) => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);

  const plans: Plan[] = [
    {
      id: 'free',
      name: 'Gratuito',
      price: 0,
      period: 'mes',
      description: 'Perfecto para equipos pequeños que están comenzando',
      icon: 'flash-outline',
      features: [
        '100 tokens IA por mes',
        '10 user stories por mes',
        'Hasta 3 proyectos activos',
        'Hasta 5 miembros por equipo',
        'Vistas básicas (Board, List)',
        'Soporte por email',
      ],
      limitations: ['Sin dashboards predictivos', 'Sin análisis de sentimiento', 'Sin exportación de reportes'],
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 12,
      period: 'mes',
      description: 'Para equipos profesionales que necesitan todo el poder de la IA',
      icon: 'crown-outline',
      popular: true,
      features: [
        'Tokens IA ilimitados',
        'User stories ilimitadas',
        'Proyectos ilimitados',
        'Miembros ilimitados',
        'Todas las vistas (Board, List, Timeline, Calendar)',
        'Dashboards predictivos con ML',
        'Análisis de sentimiento en retrospectivas',
        'Exportación de reportes (PDF, Excel)',
        'Integraciones avanzadas',
        'Soporte prioritario 24/7',
      ],
      limitations: [],
    },
  ];

  const handleUpgrade = async (planId: 'free' | 'premium') => {
    if (!user) return;

    setLoading(true);
    setUpgradingPlan(planId);

    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Update user plan
      const updatedUser = {
        ...user,
        subscription: {
          plan: planId,
          tokensUsed: user.subscription?.tokensUsed || 0,
          tokensLimit: planId === 'premium' ? -1 : 100,
          userStoriesUsed: user.subscription?.userStoriesUsed || 0,
          userStoriesLimit: planId === 'premium' ? -1 : 10,
          startDate: new Date().toISOString(),
          endDate: planId === 'premium' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : undefined,
        },
      };

      // Update in localStorage
      // Note: In a real app, this would be handled by the auth context
      // For now, we'll just call updateUser

      // Update user in the auth context
      updateUser(updatedUser);

      // Simulate API call to update user in database
      try {
        await fetch(createApiUrl(`/users/${user.id}`), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscription: updatedUser.subscription }),
        });
      } catch (apiError) {
        console.warn('Failed to update user in API, but local state updated:', apiError);
      }

      Alert.alert(
        planId === 'premium' ? '¡Bienvenido a Premium!' : 'Plan actualizado',
        planId === 'premium'
          ? 'Ahora tienes acceso a todas las funcionalidades avanzadas.'
          : 'Has cambiado al plan gratuito.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Home'),
          },
        ]
      );
    } catch (error) {
      console.error('Error upgrading plan:', error);
      Alert.alert(
        'Error',
        'No se pudo actualizar el plan. Intenta de nuevo.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
      setUpgradingPlan(null);
    }
  };

  const getIconColor = (planId: string, isPremium: boolean) => {
    if (isPremium) return '#3b82f6';
    return '#6b7280';
  };

  const FAQItem = ({ question, answer }: { question: string; answer: string }) => (
    <Card style={styles.faqCard}>
      <CardHeader>
        <CardTitle style={styles.faqQuestion}>{question}</CardTitle>
      </CardHeader>
      <CardContent>
        <Text style={styles.faqAnswer}>{answer}</Text>
      </CardContent>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Badge style={styles.headerBadge}>
            <Ionicons name="sparkles" size={12} color="#3b82f6" />
            <Text style={styles.headerBadgeText}>Planes y Precios</Text>
          </Badge>
          <Text style={styles.headerTitle}>Elige el plan perfecto para tu equipo</Text>
          <Text style={styles.headerSubtitle}>
            Comienza gratis y actualiza cuando necesites más poder. Sin compromisos, cancela cuando quieras.
          </Text>
        </View>

        {/* Plans */}
        <View style={styles.plansContainer}>
          {plans.map((plan) => {
            const isCurrentPlan = user?.subscription?.plan === plan.id;
            const isPremium = plan.id === 'premium';
            const isUpgrading = upgradingPlan === plan.id;

            return (
              <View key={plan.id} style={plan.popular ? styles.popularPlanCard : undefined}>
                <Card style={styles.planCard}>
                {plan.popular && (
                  <View style={styles.popularBadge}>
                    <Badge style={styles.popularBadgeText}>Más Popular</Badge>
                  </View>
                )}

                <CardHeader style={styles.planHeader}>
                  <View style={styles.planHeaderContent}>
                    <Ionicons
                      name={plan.icon as any}
                      size={32}
                      color={getIconColor(plan.id, isPremium)}
                    />
                    {isCurrentPlan && (
                      <Badge variant="outline" style={styles.currentPlanBadge}>
                        Plan Actual
                      </Badge>
                    )}
                  </View>
                  <CardTitle style={styles.planTitle}>{plan.name}</CardTitle>
                  <Text style={styles.planDescription}>{plan.description}</Text>
                  <View style={styles.planPrice}>
                    <Text style={styles.planPriceAmount}>${plan.price}</Text>
                    <Text style={styles.planPricePeriod}>/{plan.period}</Text>
                  </View>
                </CardHeader>

                <CardContent style={styles.planContent}>
                  <View style={styles.featuresSection}>
                    <Text style={styles.sectionTitle}>Incluye:</Text>
                    <View style={styles.featuresList}>
                      {plan.features.map((feature, index) => (
                        <View key={index} style={styles.featureItem}>
                          <Ionicons name="checkmark" size={16} color="#10b981" />
                          <Text style={styles.featureText}>{feature}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {plan.limitations.length > 0 && (
                    <View style={styles.limitationsSection}>
                      <Text style={styles.sectionTitle}>Limitaciones:</Text>
                      <View style={styles.limitationsList}>
                        {plan.limitations.map((limitation, index) => (
                          <View key={index} style={styles.limitationItem}>
                            <Text style={styles.limitationText}>• {limitation}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                </CardContent>

                <CardFooter style={styles.planFooter}>
                  <Button
                    style={styles.planButton}
                    variant={plan.popular ? 'default' : 'outline'}
                    disabled={isCurrentPlan || loading}
                    onPress={() => handleUpgrade(plan.id)}
                  >
                    {isUpgrading ? (
                      <ActivityIndicator size="small" color={plan.popular ? '#ffffff' : '#3b82f6'} />
                    ) : (
                      <>
                        <Text style={[
                          styles.planButtonText,
                          plan.popular && styles.planButtonTextPrimary
                        ]}>
                          {isCurrentPlan
                            ? 'Plan Actual'
                            : plan.id === 'premium'
                              ? 'Actualizar a Premium'
                              : 'Cambiar a Gratuito'}
                        </Text>
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
              </View>
            );
          })}
        </View>

        {/* FAQ Section */}
        <View style={styles.faqSection}>
          <Text style={styles.faqTitle}>¿Preguntas frecuentes?</Text>
          <View style={styles.faqList}>
            <FAQItem
              question="¿Puedo cambiar de plan en cualquier momento?"
              answer="Sí, puedes actualizar o degradar tu plan en cualquier momento. Los cambios se aplican inmediatamente."
            />
            <FAQItem
              question="¿Qué pasa si supero los límites del plan gratuito?"
              answer="Recibirás notificaciones cuando te acerques a los límites. Una vez alcanzados, necesitarás actualizar a Premium para continuar usando las funciones de IA."
            />
            <FAQItem
              question="¿Ofrecen descuentos para equipos grandes?"
              answer="Sí, contáctanos en sales@managewize.com para planes empresariales personalizados con descuentos por volumen."
            />
          </View>
        </View>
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
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    borderColor: '#dbeafe',
    marginBottom: 16,
  },
  headerBadgeText: {
    color: '#3b82f6',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  plansContainer: {
    marginBottom: 48,
  },
  planCard: {
    marginBottom: 24,
    position: 'relative',
  },
  popularPlanCard: {
    borderColor: '#3b82f6',
    borderWidth: 2,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    left: '50%',
    transform: [{ translateX: -50 }],
    zIndex: 1,
  },
  popularBadgeText: {
    backgroundColor: '#3b82f6',
    color: '#ffffff',
  },
  planHeader: {
    alignItems: 'center',
    paddingBottom: 16,
  },
  planHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  currentPlanBadge: {
    fontSize: 10,
  },
  planTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  planDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  planPrice: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  planPriceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  planPricePeriod: {
    fontSize: 16,
    color: '#6b7280',
    marginLeft: 4,
  },
  planContent: {
    paddingVertical: 0,
  },
  featuresSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  featuresList: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  featureText: {
    fontSize: 14,
    color: '#4b5563',
    marginLeft: 8,
    flex: 1,
  },
  limitationsSection: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  limitationsList: {
    gap: 4,
  },
  limitationItem: {
    flexDirection: 'row',
  },
  limitationText: {
    fontSize: 14,
    color: '#6b7280',
  },
  planFooter: {
    paddingTop: 0,
  },
  planButton: {
    width: '100%',
  },
  planButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  planButtonTextPrimary: {
    color: '#ffffff',
  },
  faqSection: {
    marginTop: 32,
  },
  faqTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 24,
  },
  faqList: {
    gap: 16,
  },
  faqCard: {
    marginBottom: 0,
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  faqAnswer: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
});

export default PricingScreen;