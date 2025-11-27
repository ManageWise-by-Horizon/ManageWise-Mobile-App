import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../providers/AuthProvider';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';

const { width } = Dimensions.get('window');

interface PredictiveMetrics {
  sprintCompletion: {
    current: number;
    predicted: number;
    trend: 'up' | 'down';
    confidence: number;
  };
  velocity: {
    current: number;
    predicted: number;
    trend: 'up' | 'down';
    confidence: number;
  };
  riskScore: {
    current: number;
    predicted: number;
    trend: 'up' | 'down';
    confidence: number;
  };
  teamMorale: {
    current: number;
    predicted: number;
    trend: 'up' | 'down';
    confidence: number;
  };
}

interface SentimentAnalysis {
  positive: number;
  neutral: number;
  negative: number;
  insights: string[];
}

interface TeamMember {
  name: string;
  role: string;
  tasksCompleted: number;
  velocity: number;
  quality: number;
  trend: 'up' | 'stable';
}

interface SprintPrediction {
  sprint: string;
  predictedCompletion: number;
  risks: string[];
  recommendations: string[];
}

type TabType = 'overview' | 'predictions' | 'sentiment' | 'team';

const AnalyticsScreen: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isLoading, setIsLoading] = useState(true);

  // Mock premium check - in real app, check user.subscription.plan
  const isPremium = user?.email?.includes('premium') || true; // For demo purposes

  // Mock predictive data
  const predictiveMetrics: PredictiveMetrics = {
    sprintCompletion: {
      current: 78,
      predicted: 85,
      trend: 'up',
      confidence: 92,
    },
    velocity: {
      current: 42,
      predicted: 48,
      trend: 'up',
      confidence: 88,
    },
    riskScore: {
      current: 23,
      predicted: 18,
      trend: 'down',
      confidence: 85,
    },
    teamMorale: {
      current: 8.2,
      predicted: 8.5,
      trend: 'up',
      confidence: 90,
    },
  };

  const sentimentAnalysis: SentimentAnalysis = {
    positive: 65,
    neutral: 25,
    negative: 10,
    insights: [
      'El equipo está satisfecho con la nueva herramienta de CI/CD',
      'Preocupación por la carga de trabajo en el próximo sprint',
      'Buena comunicación entre frontend y backend',
    ],
  };

  const teamPerformance: TeamMember[] = [
    {
      name: 'Ana García',
      role: 'Frontend Developer',
      tasksCompleted: 24,
      velocity: 38,
      quality: 95,
      trend: 'up',
    },
    {
      name: 'Carlos Ruiz',
      role: 'Backend Developer',
      tasksCompleted: 28,
      velocity: 42,
      quality: 92,
      trend: 'up',
    },
    {
      name: 'María López',
      role: 'UX Designer',
      tasksCompleted: 18,
      velocity: 32,
      quality: 98,
      trend: 'stable',
    },
  ];

  const sprintPredictions: SprintPrediction[] = [
    {
      sprint: 'Sprint 12',
      predictedCompletion: 88,
      risks: ['Dependencia externa con API de pagos'],
      recommendations: ['Agregar buffer de 2 días para integración'],
    },
    {
      sprint: 'Sprint 13',
      predictedCompletion: 92,
      risks: ['Vacaciones de 2 miembros del equipo'],
      recommendations: ['Reducir scope en 15%', 'Priorizar tareas críticas'],
    },
  ];

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderTabBar = () => (
    <View style={styles.tabBar}>
      {[
        { key: 'overview', label: 'Resumen', icon: 'bar-chart-outline' },
        { key: 'predictions', label: 'Predicciones', icon: 'trending-up-outline' },
        { key: 'sentiment', label: 'Sentimiento', icon: 'analytics-outline' },
        { key: 'team', label: 'Equipo', icon: 'people-outline' },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[styles.tab, activeTab === tab.key && styles.activeTab]}
          onPress={() => setActiveTab(tab.key as TabType)}
        >
          <Ionicons
            name={tab.icon as any}
            size={20}
            color={activeTab === tab.key ? '#3b82f6' : '#6b7280'}
          />
          <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverviewTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Predictive Metrics */}
      <View style={styles.metricsGrid}>
        <Card style={styles.metricCard}>
          <CardContent style={styles.metricContent}>
            <View style={styles.metricIcon}>
              <Ionicons name="checkmark-circle-outline" size={24} color="#10b981" />
            </View>
            <View style={styles.metricText}>
              <Text style={styles.metricValue}>{predictiveMetrics.sprintCompletion.current}%</Text>
              <Text style={styles.metricLabel}>Completitud del Sprint</Text>
              <View style={styles.predictionContainer}>
                <Ionicons
                  name={predictiveMetrics.sprintCompletion.trend === 'up' ? 'trending-up' : 'trending-down'}
                  size={14}
                  color={predictiveMetrics.sprintCompletion.trend === 'up' ? '#10b981' : '#ef4444'}
                />
                <Text style={styles.predictionText}>
                  Pred: {predictiveMetrics.sprintCompletion.predicted}% ({predictiveMetrics.sprintCompletion.confidence}% conf.)
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <Card style={styles.metricCard}>
          <CardContent style={styles.metricContent}>
            <View style={styles.metricIcon}>
              <Ionicons name="speedometer-outline" size={24} color="#3b82f6" />
            </View>
            <View style={styles.metricText}>
              <Text style={styles.metricValue}>{predictiveMetrics.velocity.current}</Text>
              <Text style={styles.metricLabel}>Velocidad del Equipo</Text>
              <View style={styles.predictionContainer}>
                <Ionicons
                  name={predictiveMetrics.velocity.trend === 'up' ? 'trending-up' : 'trending-down'}
                  size={14}
                  color={predictiveMetrics.velocity.trend === 'up' ? '#10b981' : '#ef4444'}
                />
                <Text style={styles.predictionText}>
                  Pred: {predictiveMetrics.velocity.predicted} ({predictiveMetrics.velocity.confidence}% conf.)
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <Card style={styles.metricCard}>
          <CardContent style={styles.metricContent}>
            <View style={styles.metricIcon}>
              <Ionicons name="warning-outline" size={24} color="#f59e0b" />
            </View>
            <View style={styles.metricText}>
              <Text style={styles.metricValue}>{predictiveMetrics.riskScore.current}%</Text>
              <Text style={styles.metricLabel}>Nivel de Riesgo</Text>
              <View style={styles.predictionContainer}>
                <Ionicons
                  name={predictiveMetrics.riskScore.trend === 'up' ? 'trending-up' : 'trending-down'}
                  size={14}
                  color={predictiveMetrics.riskScore.trend === 'up' ? '#ef4444' : '#10b981'}
                />
                <Text style={styles.predictionText}>
                  Pred: {predictiveMetrics.riskScore.predicted}% ({predictiveMetrics.riskScore.confidence}% conf.)
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>

        <Card style={styles.metricCard}>
          <CardContent style={styles.metricContent}>
            <View style={styles.metricIcon}>
              <Ionicons name="happy-outline" size={24} color="#8b5cf6" />
            </View>
            <View style={styles.metricText}>
              <Text style={styles.metricValue}>{predictiveMetrics.teamMorale.current}/10</Text>
              <Text style={styles.metricLabel}>Moral del Equipo</Text>
              <View style={styles.predictionContainer}>
                <Ionicons
                  name={predictiveMetrics.teamMorale.trend === 'up' ? 'trending-up' : 'trending-down'}
                  size={14}
                  color={predictiveMetrics.teamMorale.trend === 'up' ? '#10b981' : '#ef4444'}
                />
                <Text style={styles.predictionText}>
                  Pred: {predictiveMetrics.teamMorale.predicted}/10 ({predictiveMetrics.teamMorale.confidence}% conf.)
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
      </View>

      {/* Charts Placeholder */}
      <View style={styles.chartsContainer}>
        <Card style={styles.chartCard}>
          <CardHeader>
            <CardTitle style={styles.chartTitle}>Burndown Chart Predictivo</CardTitle>
          </CardHeader>
          <CardContent style={styles.chartContent}>
            <View style={styles.chartPlaceholder}>
              <Ionicons name="bar-chart-outline" size={48} color="#d1d5db" />
              <Text style={styles.chartPlaceholderText}>Gráfico de burndown con predicción ML</Text>
            </View>
          </CardContent>
        </Card>

        <Card style={styles.chartCard}>
          <CardHeader>
            <CardTitle style={styles.chartTitle}>Velocity Trend</CardTitle>
          </CardHeader>
          <CardContent style={styles.chartContent}>
            <View style={styles.chartPlaceholder}>
              <Ionicons name="trending-up-outline" size={48} color="#d1d5db" />
              <Text style={styles.chartPlaceholderText}>Tendencia de velocidad últimos 6 sprints</Text>
            </View>
          </CardContent>
        </Card>
      </View>
    </ScrollView>
  );

  const renderPredictionsTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {sprintPredictions.map((sprint, index) => (
        <Card key={index} style={styles.predictionCard}>
          <CardHeader>
            <CardTitle style={styles.predictionTitle}>{sprint.sprint}</CardTitle>
            <Badge variant={sprint.predictedCompletion >= 85 ? 'default' : 'secondary'}>
              {sprint.predictedCompletion}% completitud predicha
            </Badge>
          </CardHeader>
          <CardContent style={styles.predictionContent}>
            <View style={styles.risksSection}>
              <View style={styles.sectionHeader}>
                <Ionicons name="warning-outline" size={20} color="#f59e0b" />
                <Text style={styles.sectionTitle}>Riesgos Identificados</Text>
              </View>
              {sprint.risks.map((risk, i) => (
                <Text key={i} style={styles.riskItem}>• {risk}</Text>
              ))}
            </View>

            <View style={styles.recommendationsSection}>
              <View style={styles.sectionHeader}>
                <Ionicons name="checkmark-circle-outline" size={20} color="#10b981" />
                <Text style={styles.sectionTitle}>Recomendaciones</Text>
              </View>
              {sprint.recommendations.map((rec, i) => (
                <Text key={i} style={styles.recommendationItem}>• {rec}</Text>
              ))}
            </View>
          </CardContent>
        </Card>
      ))}
    </ScrollView>
  );

  const renderSentimentTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Card style={styles.sentimentCard}>
        <CardHeader>
          <CardTitle style={styles.sentimentTitle}>Análisis de Sentimiento</CardTitle>
        </CardHeader>
        <CardContent style={styles.sentimentContent}>
          <View style={styles.sentimentBars}>
            <View style={styles.sentimentBar}>
              <View style={styles.sentimentLabel}>
                <Text style={styles.sentimentLabelText}>Positivo</Text>
                <Text style={[styles.sentimentValue, { color: '#10b981' }]}>{sentimentAnalysis.positive}%</Text>
              </View>
              <Progress value={sentimentAnalysis.positive} style={styles.sentimentProgress} />
            </View>

            <View style={styles.sentimentBar}>
              <View style={styles.sentimentLabel}>
                <Text style={styles.sentimentLabelText}>Neutral</Text>
                <Text style={[styles.sentimentValue, { color: '#6b7280' }]}>{sentimentAnalysis.neutral}%</Text>
              </View>
              <Progress value={sentimentAnalysis.neutral} style={styles.sentimentProgress} />
            </View>

            <View style={styles.sentimentBar}>
              <View style={styles.sentimentLabel}>
                <Text style={styles.sentimentLabelText}>Negativo</Text>
                <Text style={[styles.sentimentValue, { color: '#ef4444' }]}>{sentimentAnalysis.negative}%</Text>
              </View>
              <Progress value={sentimentAnalysis.negative} style={styles.sentimentProgress} />
            </View>
          </View>

          <View style={styles.insightsSection}>
            <Text style={styles.insightsTitle}>Insights Clave</Text>
            {sentimentAnalysis.insights.map((insight, index) => (
              <View key={index} style={styles.insightItem}>
                <Ionicons name="bulb-outline" size={16} color="#3b82f6" />
                <Text style={styles.insightText}>{insight}</Text>
              </View>
            ))}
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );

  const renderTeamTab = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <Card style={styles.teamCard}>
        <CardHeader>
          <CardTitle style={styles.teamTitle}>Performance del Equipo</CardTitle>
        </CardHeader>
        <CardContent style={styles.teamContent}>
          {teamPerformance.map((member, index) => (
            <View key={index} style={styles.teamMember}>
              <View style={styles.memberHeader}>
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <Text style={styles.memberRole}>{member.role}</Text>
                </View>
                <Badge variant="outline">
                  <Ionicons
                    name={member.trend === 'up' ? 'trending-up' : 'analytics'}
                    size={14}
                    color={member.trend === 'up' ? '#10b981' : '#6b7280'}
                  />
                  <Text style={styles.trendText}>
                    {member.trend === 'up' ? 'Mejorando' : 'Estable'}
                  </Text>
                </Badge>
              </View>

              <View style={styles.memberStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Tareas Completadas</Text>
                  <Text style={styles.statValue}>{member.tasksCompleted}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Velocidad</Text>
                  <Text style={styles.statValue}>{member.velocity}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Calidad</Text>
                  <Text style={styles.statValue}>{member.quality}%</Text>
                </View>
              </View>
            </View>
          ))}
        </CardContent>
      </Card>
    </ScrollView>
  );

  const renderPremiumGate = () => (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.premiumContainer}>
        <View style={styles.premiumIcon}>
          <Ionicons name="lock-closed-outline" size={48} color="#3b82f6" />
        </View>
        <Text style={styles.premiumTitle}>Funcionalidad Premium</Text>
        <Text style={styles.premiumDescription}>
          Los dashboards predictivos con Machine Learning están disponibles exclusivamente para usuarios Premium.
          Actualiza tu plan para acceder a análisis avanzados, predicciones de sprints y análisis de sentimiento.
        </Text>
        <Button style={styles.premiumButton}>
          <Ionicons name="star-outline" size={16} color="#ffffff" />
          <Text style={styles.premiumButtonText}>Actualizar a Premium</Text>
        </Button>
      </View>
    </ScrollView>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Cargando analytics...</Text>
      </View>
    );
  }

  if (!isPremium) {
    return renderPremiumGate();
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="analytics-outline" size={24} color="#3b82f6" />
          <Text style={styles.headerTitle}>Dashboards Predictivos</Text>
        </View>
        <Text style={styles.headerDescription}>
          Análisis avanzado con Machine Learning e IA
        </Text>
        <Badge style={styles.premiumBadge}>
          <Ionicons name="star-outline" size={12} color="#3b82f6" />
          <Text style={styles.premiumBadgeText}>Premium</Text>
        </Badge>
      </View>

      {/* Tab Bar */}
      {renderTabBar()}

      {/* Tab Content */}
      <View style={styles.tabContent}>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'predictions' && renderPredictionsTab()}
        {activeTab === 'sentiment' && renderSentimentTab()}
        {activeTab === 'team' && renderTeamTab()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 12,
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 8,
  },
  headerDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  premiumBadge: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
    borderWidth: 1,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  premiumBadgeText: {
    color: '#3b82f6',
    fontSize: 12,
    fontWeight: '500',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  tabText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  activeTabText: {
    color: '#3b82f6',
    fontWeight: '500',
  },
  tabContent: {
    flex: 1,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    paddingTop: 0,
    gap: 12,
  },
  metricCard: {
    width: (width - 40 - 12) / 2,
    minHeight: 120,
  },
  metricContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  metricText: {
    flex: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  metricLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  predictionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  predictionText: {
    fontSize: 10,
    color: '#6b7280',
    marginLeft: 4,
  },
  chartsContainer: {
    padding: 20,
    paddingTop: 0,
    gap: 16,
  },
  chartCard: {
    margin: 0,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  chartContent: {
    paddingTop: 0,
  },
  chartPlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    borderRadius: 8,
  },
  chartPlaceholderText: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
  },
  predictionCard: {
    margin: 20,
    marginTop: 0,
  },
  predictionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  predictionContent: {
    paddingTop: 0,
    gap: 16,
  },
  risksSection: {
    gap: 8,
  },
  recommendationsSection: {
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  riskItem: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 28,
  },
  recommendationItem: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 28,
  },
  sentimentCard: {
    margin: 20,
    marginTop: 0,
  },
  sentimentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  sentimentContent: {
    paddingTop: 0,
    gap: 24,
  },
  sentimentBars: {
    gap: 16,
  },
  sentimentBar: {
    gap: 12,
  },
  sentimentLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sentimentLabelText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  sentimentValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  sentimentProgress: {
    height: 8,
  },
  insightsSection: {
    gap: 12,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  insightText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
    lineHeight: 20,
  },
  teamCard: {
    margin: 20,
    marginTop: 0,
  },
  teamTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  teamContent: {
    paddingTop: 0,
    gap: 16,
  },
  teamMember: {
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    gap: 12,
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  memberRole: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  trendText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  memberStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  premiumContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  premiumIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  premiumTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  premiumDescription: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  premiumButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  premiumButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AnalyticsScreen;