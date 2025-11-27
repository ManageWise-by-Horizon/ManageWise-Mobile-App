import * as React from 'react'
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native'

type PanelGroupProps = {
  direction?: 'horizontal' | 'vertical'
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function ResizablePanelGroup({ direction = 'vertical', style, children }: PanelGroupProps) {
  return (
    <View
      style={[
        styles.container,
        direction === 'horizontal' ? styles.horizontal : styles.vertical,
        style,
      ]}
    >
      {children}
    </View>
  )
}

type PanelProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function ResizablePanel({ children, style }: PanelProps) {
  return (
    <View style={[styles.panel, style]}>
      {children}
    </View>
  )
}

type PanelResizeHandleProps = {
  className?: string
  style?: ViewStyle
  children?: React.ReactNode
}

function ResizableHandle({ style, children }: PanelResizeHandleProps) {
  return (
    <View style={[styles.handle, style]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  vertical: {
    flexDirection: 'column',
  },
  horizontal: {
    flexDirection: 'row',
  },
  panel: {
    flex: 1,
  },
  handle: {
    width: 4,
    backgroundColor: '#e5e7eb',
  },
})

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }