import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Button } from './button'

type PaginationProps = {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function Pagination({ className, style, children }: PaginationProps) {
  return (
    <View style={[styles.container, style]}>
      {children}
    </View>
  )
}

type PaginationContentProps = {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function PaginationContent({ className, style, children }: PaginationContentProps) {
  return (
    <View style={[styles.content, style]}>
      {children}
    </View>
  )
}

type PaginationItemProps = {
  children: React.ReactNode
}

function PaginationItem({ children }: PaginationItemProps) {
  return <>{children}</>
}

type PaginationLinkProps = {
  isActive?: boolean
  children: React.ReactNode
  style?: ViewStyle
  onPress?: () => void
}

function PaginationLink({ isActive, children, style, onPress }: PaginationLinkProps) {
  return (
    <TouchableOpacity
      style={[
        styles.link,
        isActive && styles.active,
        style,
      ]}
      onPress={onPress}
    >
      {children}
    </TouchableOpacity>
  )
}

type PaginationPreviousProps = {
  className?: string
  style?: ViewStyle
  onPress?: () => void
}

function PaginationPrevious({ className, style, onPress }: PaginationPreviousProps) {
  return (
    <TouchableOpacity style={[styles.previous, style]} onPress={onPress}>
      <Ionicons name="chevron-back" size={16} color="#6b7280" />
      <Text style={styles.previousText}>Previous</Text>
    </TouchableOpacity>
  )
}

type PaginationNextProps = {
  className?: string
  style?: ViewStyle
  onPress?: () => void
}

function PaginationNext({ className, style, onPress }: PaginationNextProps) {
  return (
    <TouchableOpacity style={[styles.next, style]} onPress={onPress}>
      <Text style={styles.nextText}>Next</Text>
      <Ionicons name="chevron-forward" size={16} color="#6b7280" />
    </TouchableOpacity>
  )
}

type PaginationEllipsisProps = {
  className?: string
  style?: ViewStyle
}

function PaginationEllipsis({ className, style }: PaginationEllipsisProps) {
  return (
    <View style={[styles.ellipsis, style]}>
      <Ionicons name="ellipsis-horizontal" size={16} color="#6b7280" />
      <Text style={styles.srOnly}>More pages</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  link: {
    minWidth: 36,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  active: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  previous: {
    flexDirection: 'row',
    gap: 4,
  },
  previousText: {
    fontSize: 14,
    color: '#6b7280',
  },
  next: {
    flexDirection: 'row',
    gap: 4,
  },
  nextText: {
    fontSize: 14,
    color: '#6b7280',
  },
  ellipsis: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  srOnly: {
    position: 'absolute',
    left: -10000,
    top: -10000,
    width: 1,
    height: 1,
  },
})

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}