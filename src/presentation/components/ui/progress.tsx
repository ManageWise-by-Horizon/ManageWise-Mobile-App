import * as React from 'react'
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native'

type ProgressProps = {
  value?: number
  max?: number
  className?: string
  style?: ViewStyle
}

function Progress({ value = 0, max = 100, style }: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  return (
    <View style={[styles.container, style]}>
      <View style={styles.track}>
        <View
          style={[
            styles.indicator,
            { width: `${percentage}%` },
          ]}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 4,
  },
  track: {
    flex: 1,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    overflow: 'hidden',
  },
  indicator: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 2,
  },
})

export { Progress }