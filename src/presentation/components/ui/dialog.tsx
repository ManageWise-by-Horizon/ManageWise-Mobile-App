import * as React from 'react'
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type DialogProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

function Dialog({ open = false, onOpenChange, children }: DialogProps) {
  return (
    <Modal
      visible={open}
      animationType="fade"
      transparent={true}
      onRequestClose={() => onOpenChange?.(false)}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={() => onOpenChange?.(false)}
        >
          {children}
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  )
}

type DialogTriggerProps = {
  children: React.ReactNode
  asChild?: boolean
  onPress?: () => void
}

function DialogTrigger({ children, asChild, onPress }: DialogTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onPress: (event: any) => {
        onPress?.()
        ;(children.props as any).onPress?.(event)
      },
    } as any)
  }

  return (
    <TouchableOpacity onPress={onPress}>
      {children}
    </TouchableOpacity>
  )
}

function DialogPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function DialogClose({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress}>
      {children}
    </TouchableOpacity>
  )
}

type DialogOverlayProps = {
  style?: ViewStyle
}

function DialogOverlay({ style }: DialogOverlayProps) {
  return <View style={[styles.overlay, style]} />
}

type DialogContentProps = {
  children: React.ReactNode
  showCloseButton?: boolean
  style?: ViewStyle
}

function DialogContent({ children, showCloseButton = true, style }: DialogContentProps) {
  return (
    <View style={[styles.content, style]}>
      {children}
      {showCloseButton && (
        <TouchableOpacity style={styles.closeButton}>
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
      )}
    </View>
  )
}

type DialogHeaderProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DialogHeader({ children, style }: DialogHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      {children}
    </View>
  )
}

type DialogFooterProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DialogFooter({ children, style }: DialogFooterProps) {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  )
}

type DialogTitleProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DialogTitle({ children, style }: DialogTitleProps) {
  return (
    <Text style={[styles.title, style]}>
      {children}
    </Text>
  )
}

type DialogDescriptionProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DialogDescription({ children, style }: DialogDescriptionProps) {
  return (
    <Text style={[styles.description, style]}>
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    width: '90%',
    maxWidth: 400,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 4,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
  },
})

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}