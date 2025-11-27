import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type RadioGroupProps = {
  value?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

const RadioGroupContext = React.createContext<{
  value?: string
  onValueChange?: (value: string) => void
}>({})

function RadioGroup({ value, onValueChange, children, style }: RadioGroupProps) {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <View style={[styles.container, style]}>
        {children}
      </View>
    </RadioGroupContext.Provider>
  )
}

type RadioGroupItemProps = {
  value: string
  children?: React.ReactNode
  disabled?: boolean
  className?: string
  style?: ViewStyle
}

function RadioGroupItem({
  value,
  children,
  disabled,
  style,
}: RadioGroupItemProps) {
  const { value: selectedValue, onValueChange } = React.useContext(RadioGroupContext)
  const isSelected = selectedValue === value

  return (
    <TouchableOpacity
      style={[styles.item, style]}
      onPress={() => !disabled && onValueChange?.(value)}
      disabled={disabled}
    >
      <View style={[styles.radio, isSelected && styles.radioSelected, disabled && styles.disabled]}>
        {isSelected && (
          <View style={styles.radioInner} />
        )}
      </View>
      {children && (
        <Text style={[styles.label, disabled && styles.labelDisabled]}>
          {children}
        </Text>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  radio: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: '#3b82f6',
  },
  radioInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3b82f6',
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontSize: 14,
    color: '#374151',
  },
  labelDisabled: {
    color: '#9ca3af',
  },
})

export { RadioGroup, RadioGroupItem }