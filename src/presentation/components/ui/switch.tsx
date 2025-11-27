import * as React from 'react'
import {
  Switch as RNSwitch,
  StyleSheet,
  ViewStyle,
} from 'react-native'

type SwitchProps = {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
  style?: ViewStyle
}

function Switch({
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  style,
}: SwitchProps) {
  const [internalChecked, setInternalChecked] = React.useState(
    checked ?? defaultChecked ?? false
  )

  const isChecked = checked ?? internalChecked

  const handleValueChange = (value: boolean) => {
    if (checked === undefined) {
      setInternalChecked(value)
    }
    onCheckedChange?.(value)
  }

  return (
    <RNSwitch
      value={isChecked}
      onValueChange={handleValueChange}
      disabled={disabled}
      style={[styles.switch, style]}
      trackColor={{
        false: '#e5e7eb',
        true: '#3b82f6',
      }}
      thumbColor={isChecked ? '#ffffff' : '#f4f3f4'}
    />
  )
}

const styles = StyleSheet.create({
  switch: {
    // React Native Switch has default styling
  },
})

export { Switch }