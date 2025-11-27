import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

interface AlertProps {
  children: React.ReactNode;
  variant?: 'default' | 'destructive';
  style?: any;
}

interface AlertTitleProps {
  children: React.ReactNode;
  style?: any;
}

interface AlertDescriptionProps {
  children: React.ReactNode;
  style?: any;
}

function Alert({ children, variant = 'default', style }: AlertProps) {
  return (
    <View style={[styles.alert, variant === 'destructive' && styles.alertDestructive, style]}>
      {children}
    </View>
  );
}

function AlertTitle({ children, style }: AlertTitleProps) {
  return (
    <Text style={[styles.alertTitle, style]}>
      {children}
    </Text>
  );
}

function AlertDescription({ children, style }: AlertDescriptionProps) {
  return (
    <Text style={[styles.alertDescription, style]}>
      {children}
    </Text>
  );
}

export { Alert, AlertTitle, AlertDescription };

const styles = StyleSheet.create({
  alert: {
    width: '100%',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  alertDestructive: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    lineHeight: 20,
    flex: 1,
  },
  alertDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginTop: 4,
  },
});