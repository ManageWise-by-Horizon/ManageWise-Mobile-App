import * as React from 'react'
import {
  ScrollView,
  View,
  StyleSheet,
  ViewStyle,
  ScrollViewProps,
} from 'react-native'

type ScrollAreaProps = ScrollViewProps & {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

const ScrollArea = React.forwardRef<ScrollView, ScrollAreaProps>(
  ({ children, style, ...props }, ref) => (
    <ScrollView
      ref={ref}
      style={[styles.container, style]}
      showsVerticalScrollIndicator={true}
      showsHorizontalScrollIndicator={true}
      {...props}
    >
      {children}
    </ScrollView>
  )
)

ScrollArea.displayName = 'ScrollArea'

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})

export { ScrollArea }