import * as React from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'

type TableProps = {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function Table({ style, children }: TableProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={true}>
      <View style={[styles.table, style]}>
        {children}
      </View>
    </ScrollView>
  )
}

type TableHeaderProps = {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function TableHeader({ style, children }: TableHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      {children}
    </View>
  )
}

type TableBodyProps = {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function TableBody({ style, children }: TableBodyProps) {
  return (
    <View style={[styles.body, style]}>
      {children}
    </View>
  )
}

type TableFooterProps = {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function TableFooter({ style, children }: TableFooterProps) {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  )
}

type TableRowProps = {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function TableRow({ style, children }: TableRowProps) {
  return (
    <View style={[styles.row, style]}>
      {children}
    </View>
  )
}

type TableHeadProps = {
  className?: string
  style?: ViewStyle | TextStyle
  children: React.ReactNode
}

function TableHead({ style, children }: TableHeadProps) {
  return (
    <View style={[styles.head, style]}>
      <Text style={styles.headText}>
        {children}
      </Text>
    </View>
  )
}

type TableCellProps = {
  className?: string
  style?: ViewStyle | TextStyle
  children: React.ReactNode
}

function TableCell({ style, children }: TableCellProps) {
  return (
    <View style={[styles.cell, style]}>
      <Text style={styles.cellText}>
        {children}
      </Text>
    </View>
  )
}

type TableCaptionProps = {
  className?: string
  style?: ViewStyle | TextStyle
  children: React.ReactNode
}

function TableCaption({ style, children }: TableCaptionProps) {
  return (
    <Text style={[styles.caption, style]}>
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  table: {
    flex: 1,
    minWidth: '100%',
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  body: {
    flex: 1,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    minHeight: 48,
  },
  head: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  headText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'left',
  },
  cell: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  cellText: {
    fontSize: 14,
    color: '#374151',
  },
  caption: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 16,
  },
})

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}