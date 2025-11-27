import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type NavigationMenuProps = {
  children: React.ReactNode
  viewport?: boolean
  style?: ViewStyle
}

function NavigationMenu({ children, viewport = true, style }: NavigationMenuProps) {
  return (
    <View style={[styles.container, style]}>
      {children}
    </View>
  )
}

type NavigationMenuListProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function NavigationMenuList({ children, style }: NavigationMenuListProps) {
  return (
    <View style={[styles.list, style]}>
      {children}
    </View>
  )
}

type NavigationMenuItemProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function NavigationMenuItem({ children, style }: NavigationMenuItemProps) {
  return (
    <View style={[styles.item, style]}>
      {children}
    </View>
  )
}

type NavigationMenuTriggerProps = {
  children: React.ReactNode
  style?: ViewStyle
  onPress?: () => void
}

function NavigationMenuTrigger({ children, style, onPress }: NavigationMenuTriggerProps) {
  return (
    <TouchableOpacity
      style={[styles.trigger, style]}
      onPress={onPress}
    >
      <Text style={styles.triggerText}>{children}</Text>
      <Ionicons name="chevron-down" size={16} color="#6b7280" />
    </TouchableOpacity>
  )
}

type NavigationMenuContentProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function NavigationMenuContent({ children, style }: NavigationMenuContentProps) {
  // Simplified - just render children
  return (
    <View style={[styles.content, style]}>
      {children}
    </View>
  )
}

type NavigationMenuLinkProps = {
  children: React.ReactNode
  style?: ViewStyle
  onPress?: () => void
}

function NavigationMenuLink({ children, style, onPress }: NavigationMenuLinkProps) {
  return (
    <TouchableOpacity style={[styles.link, style]} onPress={onPress}>
      {children}
    </TouchableOpacity>
  )
}

function NavigationMenuViewport({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function NavigationMenuIndicator({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

const navigationMenuTriggerStyle = {
  // Simplified - just return empty object
}

const styles = StyleSheet.create({
  container: {
    // Base container styles
  },
  list: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  item: {
    position: 'relative',
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  triggerText: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 8,
  },
  content: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1000,
  },
  link: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
})

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
}