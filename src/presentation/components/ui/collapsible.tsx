import * as React from 'react'
import {
  View,
  TouchableOpacity,
  LayoutAnimation,
  StyleSheet,
  ViewStyle,
} from 'react-native'

interface CollapsibleProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
  style?: ViewStyle
}

function Collapsible({
  open = false,
  onOpenChange,
  children,
  style,
}: CollapsibleProps) {
  return (
    <View style={style}>
      {children}
    </View>
  )
}

interface CollapsibleTriggerProps {
  children: React.ReactNode
  style?: ViewStyle
  onPress?: () => void
}

function CollapsibleTrigger({ children, style, onPress }: CollapsibleTriggerProps) {
  return (
    <TouchableOpacity style={style} onPress={onPress}>
      {children}
    </TouchableOpacity>
  )
}

interface CollapsibleContentProps {
  open?: boolean
  children: React.ReactNode
  style?: ViewStyle
}

function CollapsibleContent({ open = false, children, style }: CollapsibleContentProps) {
  React.useEffect(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
  }, [open])

  if (!open) {
    return null
  }

  return (
    <View style={style}>
      {children}
    </View>
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }