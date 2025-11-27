import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../providers/AuthProvider';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';

interface BaseSettingItem {
  icon: string;
  label: string;
}

interface ActionSettingItem extends BaseSettingItem {
  type?: never;
  value?: string;
  action: () => void;
  onValueChange?: never;
}

interface SwitchSettingItem extends BaseSettingItem {
  type: 'switch';
  value: boolean;
  action?: never;
  onValueChange: (value: boolean) => void;
}

interface InfoSettingItem extends BaseSettingItem {
  type?: never;
  value: string;
  action?: never;
  onValueChange?: never;
}

type SettingItem = ActionSettingItem | SwitchSettingItem | InfoSettingItem;

const SettingsScreen: React.FC = () => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(true);

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Limpiar Cache',
      '¿Quieres limpiar la caché de la aplicación?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          onPress: () => {
            // TODO: Implement cache clearing
            Alert.alert('Éxito', 'Caché limpiada correctamente');
          },
        },
      ]
    );
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Restablecer Configuración',
      '¿Quieres restablecer todas las configuraciones a sus valores predeterminados?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restablecer',
          style: 'destructive',
          onPress: () => {
            setNotifications(true);
            setDarkMode(false);
            setAutoSave(true);
            setEmailUpdates(true);
            Alert.alert('Éxito', 'Configuración restablecida');
          },
        },
      ]
    );
  };

  const settingsSections: { title: string; items: SettingItem[] }[] = [
    {
      title: 'Cuenta',
      items: [
        {
          icon: 'person-outline',
          label: 'Perfil',
          value: user?.email || 'usuario@email.com',
          action: () => Alert.alert('Próximamente', 'Edición de perfil próximamente'),
        } as ActionSettingItem,
        {
          icon: 'key-outline',
          label: 'Cambiar Contraseña',
          action: () => Alert.alert('Próximamente', 'Cambio de contraseña próximamente'),
        } as ActionSettingItem,
      ],
    },
    {
      title: 'Notificaciones',
      items: [
        {
          icon: 'notifications-outline',
          label: 'Notificaciones Push',
          type: 'switch',
          value: notifications,
          onValueChange: setNotifications,
        } as SwitchSettingItem,
        {
          icon: 'mail-outline',
          label: 'Actualizaciones por Email',
          type: 'switch',
          value: emailUpdates,
          onValueChange: setEmailUpdates,
        } as SwitchSettingItem,
      ],
    },
    {
      title: 'Apariencia',
      items: [
        {
          icon: 'moon-outline',
          label: 'Modo Oscuro',
          type: 'switch',
          value: darkMode,
          onValueChange: setDarkMode,
        } as SwitchSettingItem,
      ],
    },
    {
      title: 'Comportamiento',
      items: [
        {
          icon: 'save-outline',
          label: 'Guardado Automático',
          type: 'switch',
          value: autoSave,
          onValueChange: setAutoSave,
        } as SwitchSettingItem,
      ],
    },
    {
      title: 'Aplicación',
      items: [
        {
          icon: 'information-circle-outline',
          label: 'Versión',
          value: '1.0.0',
        } as InfoSettingItem,
        {
          icon: 'trash-outline',
          label: 'Limpiar Caché',
          action: handleClearCache,
        } as ActionSettingItem,
        {
          icon: 'refresh-outline',
          label: 'Restablecer Configuración',
          action: handleResetSettings,
        } as ActionSettingItem,
      ],
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="settings-outline" size={24} color="#3b82f6" />
          <Text style={styles.headerTitle}>Configuración</Text>
        </View>
        <Text style={styles.headerDescription}>
          Personaliza tu experiencia en ManageWize
        </Text>
      </View>

      {/* Settings Sections */}
      {settingsSections.map((section, sectionIndex) => (
        <Card key={sectionIndex} style={styles.settingsCard}>
          <CardHeader>
            <CardTitle style={styles.sectionTitle}>{section.title}</CardTitle>
          </CardHeader>
          <CardContent style={styles.sectionContent}>
            {section.items.map((item, itemIndex) => (
              <View key={itemIndex}>
                <TouchableOpacity
                  style={styles.settingItem}
                  onPress={'action' in item ? item.action : undefined}
                  disabled={'type' in item && item.type === 'switch'}
                >
                  <View style={styles.settingLeft}>
                    <View style={styles.settingIcon}>
                      <Ionicons name={item.icon as any} size={20} color="#6b7280" />
                    </View>
                    <View style={styles.settingText}>
                      <Text style={styles.settingLabel}>{item.label}</Text>
                      {'value' in item && typeof item.value === 'string' && (
                        <Text style={styles.settingValue}>{item.value}</Text>
                      )}
                    </View>
                  </View>

                  {'type' in item && item.type === 'switch' ? (
                    <Switch
                      value={item.value}
                      onValueChange={item.onValueChange}
                      trackColor={{ false: '#d1d5db', true: '#3b82f6' }}
                      thumbColor="#ffffff"
                    />
                  ) : 'action' in item ? (
                    <Ionicons name="chevron-forward-outline" size={20} color="#d1d5db" />
                  ) : null}
                </TouchableOpacity>
                {itemIndex < section.items.length - 1 && (
                  <View style={styles.separator} />
                )}
              </View>
            ))}
          </CardContent>
        </Card>
      ))}

      {/* Logout Button */}
      <View style={styles.logoutContainer}>
        <Button
          onPress={handleLogout}
          style={styles.logoutButton}
        >
          <Ionicons name="log-out-outline" size={16} color="#ffffff" />
          <Text style={styles.logoutButtonText}>Cerrar Sesión</Text>
        </Button>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          ManageWize v1.0.0
        </Text>
        <Text style={styles.footerSubtext}>
          © 2025 ManageWise. Todos los derechos reservados.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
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
  settingsCard: {
    margin: 20,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  sectionContent: {
    paddingTop: 0,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: '#111827',
  },
  settingValue: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: '#f3f4f6',
  },
  logoutContainer: {
    padding: 20,
    paddingTop: 0,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    padding: 20,
    paddingTop: 0,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
});

export default SettingsScreen;