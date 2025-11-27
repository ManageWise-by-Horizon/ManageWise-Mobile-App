import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  className?: string;
  style?: any;
}

function Badge({ children, variant = 'default', className, style }: BadgeProps) {
  return (
    <View style={[styles.badge, getVariantStyle(variant), style]}>
      {typeof children === 'string' ? (
        <Text style={[styles.badgeText, getVariantTextStyle(variant)]}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

function getVariantStyle(variant: string) {
  switch (variant) {
    case 'secondary':
      return styles.badgeSecondary;
    case 'destructive':
      return styles.badgeDestructive;
    case 'outline':
      return styles.badgeOutline;
    default:
      return styles.badgeDefault;
  }
}

function getVariantTextStyle(variant: string) {
  switch (variant) {
    case 'secondary':
      return styles.badgeTextSecondary;
    case 'destructive':
      return styles.badgeTextDestructive;
    case 'outline':
      return styles.badgeTextOutline;
    default:
      return styles.badgeTextDefault;
  }
}

export { Badge };

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    gap: 4,
  },
  badgeDefault: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  badgeSecondary: {
    backgroundColor: '#f3f4f6',
    borderColor: '#f3f4f6',
  },
  badgeDestructive: {
    backgroundColor: '#dc2626',
    borderColor: '#dc2626',
  },
  badgeOutline: {
    backgroundColor: 'transparent',
    borderColor: '#d1d5db',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  badgeTextDefault: {
    color: '#ffffff',
  },
  badgeTextSecondary: {
    color: '#374151',
  },
  badgeTextDestructive: {
    color: '#ffffff',
  },
  badgeTextOutline: {
    color: '#374151',
  },
});