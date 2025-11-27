import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type ToastProps = {
  variant?: 'default' | 'destructive'
  children?: React.ReactNode
  className?: string
  style?: ViewStyle
}

function Toast({ variant = 'default', children, style }: ToastProps) {
  return (
    <View style={[styles.toast, styles[variant], style]}>
      {children}
    </View>
  )
}

type ToastActionProps = {
  children: React.ReactNode
  altText?: string
  className?: string
  style?: ViewStyle
}

function ToastAction({ children, style }: ToastActionProps) {
  return (
    <TouchableOpacity style={[styles.action, style]}>
      {children}
    </TouchableOpacity>
  )
}

type ToastCloseProps = {
  className?: string
  style?: ViewStyle
}

function ToastClose({ style }: ToastCloseProps) {
  return (
    <TouchableOpacity style={[styles.close, style]}>
      <Ionicons name="close" size={16} color="#6b7280" />
    </TouchableOpacity>
  )
}

type ToastDescriptionProps = {
  children?: React.ReactNode
  className?: string
  style?: TextStyle
}

function ToastDescription({ children, style }: ToastDescriptionProps) {
  return (
    <Text style={[styles.description, style]}>
      {children}
    </Text>
  )
}

type ToastTitleProps = {
  children?: React.ReactNode
  className?: string
  style?: TextStyle
}

function ToastTitle({ children, style }: ToastTitleProps) {
  return (
    <Text style={[styles.title, style]}>
      {children}
    </Text>
  )
}

type ToastProviderProps = {
  children: React.ReactNode
}

function ToastProvider({ children }: ToastProviderProps) {
  return <>{children}</>
}

type ToastViewportProps = {
  className?: string
  style?: ViewStyle
  children?: React.ReactNode
}

function ToastViewport({ style, children }: ToastViewportProps) {
  return (
    <View style={[styles.viewport, style]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 8,
  },
  default: {
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  destructive: {
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  action: {
    marginLeft: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
  },
  close: {
    marginLeft: 16,
    padding: 4,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  viewport: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    padding: 16,
  },
})

export {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
}