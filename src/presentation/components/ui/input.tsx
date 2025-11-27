import * as React from 'react'
import {
  TextInput,
  StyleSheet,
  ViewStyle,
  TextInputProps,
  View,
} from 'react-native'

interface InputProps extends TextInputProps {
  style?: ViewStyle
}

function Input({
  style,
  ...props
}: InputProps) {
  return (
    <TextInput
      style={[
        styles.input,
        style,
      ]}
      placeholderTextColor="#9ca3af"
      {...props}
    />
  )
}

const styles = StyleSheet.create({
  input: {
    height: 36,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#ffffff',
    color: '#000000',
  },
})

export { Input }