import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type MenubarProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function Menubar({ children, style }: MenubarProps) {
  return (
    <View style={[styles.container, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {children}
      </ScrollView>
    </View>
  )
}

type MenubarMenuProps = {
  children: React.ReactNode
}

function MenubarMenu({ children }: MenubarMenuProps) {
  return <>{children}</>
}

type MenubarGroupProps = {
  children: React.ReactNode
}

function MenubarGroup({ children }: MenubarGroupProps) {
  return <>{children}</>
}

function MenubarPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function MenubarRadioGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

type MenubarTriggerProps = {
  children: React.ReactNode
  style?: ViewStyle
  onPress?: () => void
}

function MenubarTrigger({ children, style, onPress }: MenubarTriggerProps) {
  return (
    <TouchableOpacity
      style={[styles.trigger, style]}
      onPress={onPress}
    >
      {children}
    </TouchableOpacity>
  )
}

type MenubarContentProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function MenubarContent({ children, style }: MenubarContentProps) {
  // Simplified - just render children
  return (
    <View style={[styles.content, style]}>
      {children}
    </View>
  )
}

type MenubarItemProps = {
  children: React.ReactNode
  onSelect?: () => void
  disabled?: boolean
  variant?: 'default' | 'destructive'
  inset?: boolean
  style?: ViewStyle
}

function MenubarItem({
  children,
  onSelect,
  disabled = false,
  variant = 'default',
  inset = false,
  style,
}: MenubarItemProps) {
  return (
    <TouchableOpacity
      style={[
        styles.item,
        disabled && styles.disabled,
        variant === 'destructive' && styles.destructive,
        inset && styles.inset,
        style,
      ]}
      onPress={onSelect}
      disabled={disabled}
    >
      {children}
    </TouchableOpacity>
  )
}

type MenubarCheckboxItemProps = {
  children: React.ReactNode
  checked?: boolean
  onSelect?: () => void
  style?: ViewStyle
}

function MenubarCheckboxItem({ children, checked, onSelect, style }: MenubarCheckboxItemProps) {
  return (
    <TouchableOpacity
      style={[styles.checkboxItem, style]}
      onPress={onSelect}
    >
      <View style={styles.checkboxContainer}>
        {checked && <Ionicons name="checkmark" size={16} color="#000" />}
      </View>
      {children}
    </TouchableOpacity>
  )
}

type MenubarRadioItemProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function MenubarRadioItem({ children, style }: MenubarRadioItemProps) {
  return (
    <TouchableOpacity style={[styles.radioItem, style]}>
      <View style={styles.radioContainer}>
        <View style={styles.radioDot} />
      </View>
      {children}
    </TouchableOpacity>
  )
}

type MenubarLabelProps = {
  children: React.ReactNode
  inset?: boolean
  style?: TextStyle
}

function MenubarLabel({ children, inset, style }: MenubarLabelProps) {
  return (
    <Text style={[styles.label, inset && styles.labelInset, style]}>
      {children}
    </Text>
  )
}

type MenubarSeparatorProps = {
  style?: ViewStyle
}

function MenubarSeparator({ style }: MenubarSeparatorProps) {
  return <View style={[styles.separator, style]} />
}

type MenubarShortcutProps = {
  children: React.ReactNode
  style?: TextStyle
}

function MenubarShortcut({ children, style }: MenubarShortcutProps) {
  return (
    <Text style={[styles.shortcut, style]}>
      {children}
    </Text>
  )
}

function MenubarSub({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function MenubarSubTrigger({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function MenubarSubContent({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

const styles = StyleSheet.create({
  container: {
    height: 36,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 6,
  },
  scrollContent: {
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  trigger: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 2,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    // Simplified content styling
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 36,
  },
  disabled: {
    opacity: 0.5,
  },
  destructive: {
    // Add destructive styling if needed
  },
  inset: {
    paddingLeft: 32,
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  checkboxContainer: {
    width: 16,
    height: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 2,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  radioContainer: {
    width: 16,
    height: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3b82f6',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    paddingHorizontal: 12,
    paddingVertical: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  labelInset: {
    paddingLeft: 32,
  },
  separator: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 8,
  },
  shortcut: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
    marginLeft: 'auto',
  },
})

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
}