import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { createApiUrl } from '../../../infrastructure/services/api-config';
import { MODERN_GRADIENTS, GLASSMORPHISM, MODERN_SHADOWS, MODERN_SHAPES } from '../../styles/modern-theme';

type ForgotPasswordScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ForgotPassword'>;

export default function ForgotPasswordScreen() {
  const navigation = useNavigation<ForgotPasswordScreenNavigationProp>();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendRecoveryEmail = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Por favor ingresa tu email');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Por favor ingresa un email válido');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(createApiUrl('/users'));
      const users = await response.json();
      const userExists = users.find((u: any) => u.email === email.trim());

      if (!userExists) {
        Alert.alert('Email no encontrado', 'No existe una cuenta asociada a este email');
        setLoading(false);
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 1500));

      Alert.alert(
        'Email enviado',
        'Hemos enviado un enlace de recuperación a tu email.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('ResetPassword', { email: email.trim() }),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar el email. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header con fondo moderno */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="key-outline" size={64} color="#FFF" />
          </View>
          <Text style={styles.headerTitle}>Recuperar Contraseña</Text>
          <Text style={styles.headerSubtitle}>
            Te ayudaremos a recuperar el acceso a tu cuenta
          </Text>
        </View>

        <Card style={styles.card}>
          <CardContent>
            <View style={styles.form}>
              <View style={[styles.infoBox, MODERN_SHAPES.rounded]}>
                <Ionicons name="information-circle" size={20} color="#6366F1" />
                <Text style={styles.infoText}>
                  Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña
                </Text>
              </View>

              <View style={styles.inputGroup}>
                <Label style={styles.label}>Email</Label>
                <View style={[styles.inputWrapper, MODERN_SHAPES.rounded]}>
                  <View style={[styles.iconBox, MODERN_SHAPES.rounded]}>
                    <Ionicons name="mail-outline" size={20} color="#6366F1" />
                  </View>
                  <Input
                    placeholder="tu@email.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!loading}
                    style={styles.input}
                  />
                </View>
              </View>

              <TouchableOpacity
                onPress={handleSendRecoveryEmail}
                disabled={loading || !email.trim()}
                activeOpacity={0.8}
              >
                <View style={styles.submitButton}>
                  {loading ? (
                    <Ionicons name="hourglass-outline" size={20} color="#FFF" />
                  ) : (
                    <Ionicons name="send" size={20} color="#FFF" />
                  )}
                  <Text style={styles.submitButtonText}>
                    {loading ? 'Enviando...' : 'Enviar Enlace'}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.backButton}
              >
                <Ionicons name="arrow-back" size={20} color="#6366F1" />
                <Text style={styles.backButtonText}>Volver al Login</Text>
              </TouchableOpacity>
            </View>
          </CardContent>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
    paddingTop: 0,
  },
  header: {
    padding: 32,
    paddingTop: 60,
    paddingBottom: 100,
    alignItems: 'center',
    marginBottom: -50,
    overflow: 'hidden',
    backgroundColor: '#6366F1',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 16,
  },
  headerSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.95)',
    marginTop: 12,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  card: {
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
    borderWidth: 0,
  },
  form: {
    gap: 24,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    padding: 16,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#4338CA',
    lineHeight: 20,
  },
  inputGroup: {
    gap: 10,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  iconBox: {
    width: 48,
    height: 48,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 0,
    paddingHorizontal: 16,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    marginTop: 8,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFF',
  },
  backButtonText: {
    color: '#6366F1',
    fontSize: 15,
    fontWeight: '600',
  },
});
