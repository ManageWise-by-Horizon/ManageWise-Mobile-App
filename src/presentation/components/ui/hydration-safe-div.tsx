import * as React from 'react'
import { View, ViewStyle } from 'react-native'

interface HydrationSafeDivProps {
  children?: React.ReactNode
  style?: ViewStyle
}

// In React Native, hydration issues don't exist like in web React
// This component is a simple View wrapper for compatibility
export const HydrationSafeDiv = React.forwardRef<View, HydrationSafeDivProps>(
  ({ children, style, ...props }, ref) => {
    return (
      <View
        ref={ref}
        style={style}
        {...props}
      >
        {children}
      </View>
    )
  }
)

HydrationSafeDiv.displayName = "HydrationSafeDiv"