import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  asChild?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: any;
  onPress?: () => void;
}

function Button({
  children,
  variant = 'default',
  size = 'default',
  asChild = false,
  disabled = false,
  loading = false,
  style,
  onPress,
}: ButtonProps) {
  if (asChild) {
    return <>{children}</>;
  }

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getVariantStyle(variant),
        getSizeStyle(size),
        disabled && styles.buttonDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getLoadingColor(variant)} />
      ) : null}
      {typeof children === 'string' ? (
        <Text style={[styles.buttonText, getVariantTextStyle(variant)]}>
          {children}
        </Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

function getVariantStyle(variant: string) {
  switch (variant) {
    case 'destructive':
      return styles.buttonDestructive;
    case 'outline':
      return styles.buttonOutline;
    case 'secondary':
      return styles.buttonSecondary;
    case 'ghost':
      return styles.buttonGhost;
    case 'link':
      return styles.buttonLink;
    default:
      return styles.buttonDefault;
  }
}

function getVariantTextStyle(variant: string) {
  switch (variant) {
    case 'destructive':
      return styles.buttonTextDestructive;
    case 'outline':
      return styles.buttonTextOutline;
    case 'secondary':
      return styles.buttonTextSecondary;
    case 'ghost':
      return styles.buttonTextGhost;
    case 'link':
      return styles.buttonTextLink;
    default:
      return styles.buttonTextDefault;
  }
}

function getSizeStyle(size: string) {
  switch (size) {
    case 'sm':
      return styles.buttonSm;
    case 'lg':
      return styles.buttonLg;
    case 'icon':
      return styles.buttonIcon;
    default:
      return styles.buttonDefaultSize;
  }
}

function getLoadingColor(variant: string) {
  switch (variant) {
    case 'outline':
    case 'secondary':
    case 'ghost':
      return '#374151';
    default:
      return '#ffffff';
  }
}

export { Button };

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  buttonDefault: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  buttonDestructive: {
    backgroundColor: '#dc2626',
    borderColor: '#dc2626',
  },
  buttonOutline: {
    backgroundColor: '#ffffff',
    borderColor: '#d1d5db',
  },
  buttonSecondary: {
    backgroundColor: '#f3f4f6',
    borderColor: '#f3f4f6',
  },
  buttonGhost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  buttonLink: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonDefaultSize: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 36,
  },
  buttonSm: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 32,
  },
  buttonLg: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 40,
  },
  buttonIcon: {
    width: 36,
    height: 36,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  buttonTextDefault: {
    color: '#ffffff',
  },
  buttonTextDestructive: {
    color: '#ffffff',
  },
  buttonTextOutline: {
    color: '#374151',
  },
  buttonTextSecondary: {
    color: '#374151',
  },
  buttonTextGhost: {
    color: '#374151',
  },
  buttonTextLink: {
    color: '#3b82f6',
    textDecorationLine: 'underline',
  },
});