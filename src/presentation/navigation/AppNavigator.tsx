import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../providers/AuthProvider';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/register/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import HomeScreen from '../screens/dashboard/HomeScreen';
import ProjectsScreen from '../screens/dashboard/ProjectsScreen';
import ProjectDetailScreen from '../screens/dashboard/projects/ProjectDetailScreen';
import ProjectHistoryScreen from '../screens/dashboard/projects/ProjectHistoryScreen';
import CreateProjectScreen from '../screens/dashboard/projects/CreateProjectScreen';
import AIGenerationScreen from '../screens/dashboard/projects/AIGenerationScreen';
import TasksScreen from '../screens/dashboard/TasksScreen';
import AnalyticsScreen from '../screens/dashboard/AnalyticsScreen';
import SettingsScreen from '../screens/dashboard/SettingsScreen';
import OKRsScreen from '../screens/dashboard/okrs/OKRsScreen';
import PricingScreen from '../screens/dashboard/pricing/PricingScreen';
import RetrospectiveScreen from '../screens/dashboard/retrospectives/RetrospectiveScreen';
import CalendarScreen from '../screens/dashboard/calendar/CalendarScreen';
import EpicsScreen from '../screens/dashboard/epics/EpicsScreen';
import { LoadingScreen } from '../components/loading/LoadingScreen';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ResetPassword: { email: string };
  Home: undefined;
  Projects: undefined;
  CreateProject: undefined;
  AIGeneration: undefined;
  ProjectDetail: { projectId: string };
  ProjectHistory: { projectId: string };
  Tasks: undefined;
  Analytics: undefined;
  Settings: undefined;
  OKRs: undefined;
  Pricing: undefined;
  Retrospective: { sprintId?: string };
  Calendar: undefined;
  Epics: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#3b82f6',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      {user ? (
        <>
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: 'Dashboard' }}
          />
          <Stack.Screen
            name="Projects"
            component={ProjectsScreen}
            options={{ title: 'Proyectos' }}
          />
          <Stack.Screen
            name="CreateProject"
            component={CreateProjectScreen}
            options={{ title: 'Crear Proyecto' }}
          />
          <Stack.Screen
            name="AIGeneration"
            component={AIGenerationScreen}
            options={{ title: 'Generar con IA' }}
          />
          <Stack.Screen
            name="ProjectDetail"
            component={ProjectDetailScreen}
            options={{ title: 'Proyecto' }}
          />
          <Stack.Screen
            name="ProjectHistory"
            component={ProjectHistoryScreen}
            options={{ title: 'Historial' }}
          />
          <Stack.Screen
            name="Tasks"
            component={TasksScreen}
            options={{ title: 'Tareas' }}
          />
          <Stack.Screen
            name="Analytics"
            component={AnalyticsScreen}
            options={{ title: 'Analytics' }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: 'Configuración' }}
          />
          <Stack.Screen
            name="OKRs"
            component={OKRsScreen}
            options={{ title: 'OKRs' }}
          />
          <Stack.Screen
            name="Pricing"
            component={PricingScreen}
            options={{ title: 'Precios' }}
          />
          <Stack.Screen
            name="Retrospective"
            component={RetrospectiveScreen}
            options={{ title: 'Retrospectivas' }}
          />
          <Stack.Screen
            name="Calendar"
            component={CalendarScreen}
            options={{ title: 'Calendario & Reuniones' }}
          />
          <Stack.Screen
            name="Epics"
            component={EpicsScreen}
            options={{ title: 'Épicas' }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: 'Registro' }}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ResetPassword"
            component={ResetPasswordScreen}
            options={{ headerShown: false }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
