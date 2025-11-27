import * as React from 'react'
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'

type ToggleProps = {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  disabled?: boolean
  children?: React.ReactNode
  className?: string
  style?: ViewStyle
  variant?: 'default' | 'outline'
  size?: 'default' | 'sm' | 'lg'
}

function Toggle({
  pressed,
  defaultPressed,
  onPressedChange,
  disabled,
  children,
  style,
  variant = 'default',
  size = 'default',
}: ToggleProps) {
  const [internalPressed, setInternalPressed] = React.useState(
    pressed ?? defaultPressed ?? false
  )

  const isPressed = pressed ?? internalPressed

  const handlePress = () => {
    if (disabled) return

    const newPressed = !isPressed
    if (pressed === undefined) {
      setInternalPressed(newPressed)
    }
    onPressedChange?.(newPressed)
  }

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return styles.sm
      case 'lg':
        return styles.lg
      default:
        return styles.default
    }
  }

  const getVariantStyles = () => {
    if (variant === 'outline') {
      return isPressed ? styles.outlinePressed : styles.outline
    }
    return isPressed ? styles.defaultPressed : styles.defaultVariant
  }

  return (
    <TouchableOpacity
      style={[
        styles.base,
        getSizeStyles(),
        getVariantStyles(),
        disabled && styles.disabled,
        style,
      ]}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      {children}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  default: {
    height: 36,
    paddingHorizontal: 8,
    minWidth: 36,
  },
  sm: {
    height: 32,
    paddingHorizontal: 6,
    minWidth: 32,
  },
  lg: {
    height: 40,
    paddingHorizontal: 10,
    minWidth: 40,
  },
  defaultVariant: {
    backgroundColor: 'transparent',
  },
  defaultPressed: {
    backgroundColor: '#f3f4f6',
  },
  outline: {
    backgroundColor: 'transparent',
    borderColor: '#d1d5db',
  },
  outlinePressed: {
    backgroundColor: '#f9fafb',
    borderColor: '#d1d5db',
  },
  disabled: {
    opacity: 0.5,
  },
})

export { Toggle }