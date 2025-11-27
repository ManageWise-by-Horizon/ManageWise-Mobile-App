import * as React from 'react'
import {
  TouchableOpacity,
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

interface CheckboxProps {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  style?: ViewStyle
  children?: React.ReactNode
}

const Checkbox = React.forwardRef<View, CheckboxProps>(
  ({ checked = false, onCheckedChange, disabled = false, style, children, ...props }, ref) => {
    const handlePress = () => {
      if (!disabled && onCheckedChange) {
        onCheckedChange(!checked)
      }
    }

    return (
      <TouchableOpacity
        ref={ref}
        style={[
          styles.container,
          disabled && styles.disabled,
          style,
        ]}
        onPress={handlePress}
        disabled={disabled}
        {...props}
      >
        <View style={[
          styles.checkbox,
          checked && styles.checked,
          disabled && styles.disabled,
        ]}>
          {checked && (
            <Ionicons
              name="checkmark"
              size={16}
              color="#ffffff"
            />
          )}
        </View>
        {children}
      </TouchableOpacity>
    )
  }
)

Checkbox.displayName = 'Checkbox'

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderRadius: 4,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checked: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  disabled: {
    opacity: 0.5,
  },
})

export { Checkbox }