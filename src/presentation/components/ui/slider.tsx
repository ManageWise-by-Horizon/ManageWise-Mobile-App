import * as React from 'react'
import {
  View,
  PanResponder,
  StyleSheet,
  ViewStyle,
  Dimensions,
} from 'react-native'

const { width: screenWidth } = Dimensions.get('window')

type SliderProps = {
  value?: number[]
  defaultValue?: number[]
  min?: number
  max?: number
  step?: number
  onValueChange?: (value: number[]) => void
  className?: string
  style?: ViewStyle
}

function Slider({
  value,
  defaultValue = [0],
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  style,
}: SliderProps) {
  const [internalValue, setInternalValue] = React.useState<number[]>(
    value || defaultValue
  )

  const currentValue = value || internalValue

  const handleValueChange = (newValue: number[]) => {
    if (!value) {
      setInternalValue(newValue)
    }
    onValueChange?.(newValue)
  }

  const panResponder = React.useMemo(() => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt, gestureState) => {
        // Handle initial touch
      },
      onPanResponderMove: (evt, gestureState) => {
        // Handle drag movement
        const { moveX } = gestureState
        const sliderWidth = screenWidth - 32 // Assuming some padding
        const percentage = Math.max(0, Math.min(1, (moveX - 16) / sliderWidth))
        const newValue = Math.round((percentage * (max - min) + min) / step) * step
        handleValueChange([newValue])
      },
      onPanResponderRelease: () => {
        // Handle release
      },
    })
  }, [min, max, step, handleValueChange])

  const percentage = ((currentValue[0] - min) / (max - min)) * 100

  return (
    <View style={[styles.container, style]}>
      <View style={styles.track}>
        <View
          style={[
            styles.range,
            { width: `${percentage}%` },
          ]}
        />
        <View
          style={[
            styles.thumb,
            { left: `${percentage}%` },
          ]}
          {...panResponder.panHandlers}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 20,
    justifyContent: 'center',
  },
  track: {
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    position: 'relative',
  },
  range: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 2,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  thumb: {
    position: 'absolute',
    top: '50%',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#3b82f6',
    transform: [{ translateY: -10 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
})

export { Slider }