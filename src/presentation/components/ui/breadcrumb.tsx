import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface BreadcrumbProps {
  children: React.ReactNode;
  style?: any;
}

interface BreadcrumbListProps {
  children: React.ReactNode;
  className?: string;
  style?: any;
}

interface BreadcrumbItemProps {
  children: React.ReactNode;
  className?: string;
  style?: any;
}

interface BreadcrumbLinkProps {
  children: React.ReactNode;
  asChild?: boolean;
  className?: string;
  style?: any;
  onPress?: () => void;
}

interface BreadcrumbPageProps {
  children: React.ReactNode;
  className?: string;
  style?: any;
}

interface BreadcrumbSeparatorProps {
  children?: React.ReactNode;
  className?: string;
  style?: any;
}

interface BreadcrumbEllipsisProps {
  className?: string;
  style?: any;
}

function Breadcrumb({ children, style }: BreadcrumbProps) {
  return (
    <View style={[styles.breadcrumb, style]}>
      {children}
    </View>
  );
}

function BreadcrumbList({ children, className, style }: BreadcrumbListProps) {
  return (
    <View style={[styles.breadcrumbList, style]}>
      {children}
    </View>
  );
}

function BreadcrumbItem({ children, className, style }: BreadcrumbItemProps) {
  return (
    <View style={[styles.breadcrumbItem, style]}>
      {children}
    </View>
  );
}

function BreadcrumbLink({ children, asChild, className, style, onPress }: BreadcrumbLinkProps) {
  if (asChild) {
    return <>{children}</>;
  }

  return (
    <TouchableOpacity style={[styles.breadcrumbLink, style]} onPress={onPress} activeOpacity={0.7}>
      {typeof children === 'string' ? (
        <Text style={styles.breadcrumbLinkText}>{children}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

function BreadcrumbPage({ children, className, style }: BreadcrumbPageProps) {
  return (
    <Text style={[styles.breadcrumbPage, style]}>
      {children}
    </Text>
  );
}

function BreadcrumbSeparator({ children, className, style }: BreadcrumbSeparatorProps) {
  return (
    <View style={[styles.breadcrumbSeparator, style]}>
      {children || <Ionicons name="chevron-forward" size={14} color="#6b7280" />}
    </View>
  );
}

function BreadcrumbEllipsis({ className, style }: BreadcrumbEllipsisProps) {
  return (
    <View style={[styles.breadcrumbEllipsis, style]}>
      <Ionicons name="ellipsis-horizontal" size={16} color="#6b7280" />
    </View>
  );
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};

const styles = StyleSheet.create({
  breadcrumb: {
    // Container styles
  },
  breadcrumbList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  breadcrumbItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  breadcrumbLink: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  breadcrumbLinkText: {
    color: '#3b82f6',
    fontSize: 14,
  },
  breadcrumbPage: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '500',
  },
  breadcrumbSeparator: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  breadcrumbEllipsis: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});