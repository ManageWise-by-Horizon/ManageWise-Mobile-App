import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface AlertDialogProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface AlertDialogTriggerProps {
  children: React.ReactNode;
  onPress?: () => void;
}

interface AlertDialogContentProps {
  children: React.ReactNode;
  style?: any;
}

interface AlertDialogHeaderProps {
  children: React.ReactNode;
  style?: any;
}

interface AlertDialogFooterProps {
  children: React.ReactNode;
  style?: any;
}

interface AlertDialogTitleProps {
  children: React.ReactNode;
  style?: any;
}

interface AlertDialogDescriptionProps {
  children: React.ReactNode;
  style?: any;
}

interface AlertDialogActionProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
}

interface AlertDialogCancelProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
}

function AlertDialog({ children, open, onOpenChange }: AlertDialogProps) {
  return (
    <>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as any, { open, onOpenChange })
          : child
      )}
    </>
  );
}

function AlertDialogTrigger({ children, onPress }: AlertDialogTriggerProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      {children}
    </TouchableOpacity>
  );
}

function AlertDialogContent({ children, open, onOpenChange, style }: AlertDialogContentProps & { open?: boolean; onOpenChange?: (open: boolean) => void }) {
  if (!open) return null;

  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={() => onOpenChange?.(false)}
    >
      <View style={styles.overlay}>
        <View style={[styles.content, style]}>
          {React.Children.map(children, (child) =>
            React.isValidElement(child)
              ? React.cloneElement(child as any, { onClose: () => onOpenChange?.(false) })
              : child
          )}
        </View>
      </View>
    </Modal>
  );
}

function AlertDialogHeader({ children, style }: AlertDialogHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      {children}
    </View>
  );
}

function AlertDialogFooter({ children, style }: AlertDialogFooterProps) {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  );
}

function AlertDialogTitle({ children, style }: AlertDialogTitleProps) {
  return (
    <Text style={[styles.title, style]}>
      {children}
    </Text>
  );
}

function AlertDialogDescription({ children, style }: AlertDialogDescriptionProps) {
  return (
    <Text style={[styles.description, style]}>
      {children}
    </Text>
  );
}

function AlertDialogAction({ children, onPress, style }: AlertDialogActionProps) {
  return (
    <TouchableOpacity
      style={[styles.actionButton, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {typeof children === 'string' ? (
        <Text style={styles.actionButtonText}>{children}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

function AlertDialogCancel({ children, onPress, style }: AlertDialogCancelProps) {
  return (
    <TouchableOpacity
      style={[styles.cancelButton, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {typeof children === 'string' ? (
        <Text style={styles.cancelButtonText}>{children}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  header: {
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  actionButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  cancelButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
  },
});