import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from './src/presentation/providers/AuthProvider';
import Toast from 'react-native-toast-message';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/presentation/navigation/AppNavigator';
import { ErrorBoundary } from './src/presentation/components/error-boundary/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AuthProvider>
          <NavigationContainer>
            <AppNavigator />
            <Toast />
          </NavigationContainer>
        </AuthProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
