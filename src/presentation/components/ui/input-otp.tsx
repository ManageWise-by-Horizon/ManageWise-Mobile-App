import * as React from 'react'
import {
  View,
  TextInput,
  StyleSheet,
  ViewStyle,
  TextInputProps,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type InputOTPProps = {
  value?: string
  onChange?: (value: string) => void
  maxLength?: number
  disabled?: boolean
  containerStyle?: ViewStyle
  style?: ViewStyle
}

function InputOTP({
  value = '',
  onChange,
  maxLength = 6,
  disabled = false,
  containerStyle,
  style,
}: InputOTPProps) {
  const inputsRef = React.useRef<TextInput[]>([])
  const [otp, setOtp] = React.useState(value.split(''))

  React.useEffect(() => {
    setOtp(value.split(''))
  }, [value])

  const handleChange = (text: string, index: number) => {
    if (text.length > 1) return // Only allow single character

    const newOtp = [...otp]
    newOtp[index] = text
    setOtp(newOtp)

    const newValue = newOtp.join('')
    onChange?.(newValue)

    // Auto-focus next input
    if (text && index < maxLength - 1) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  const handleKeyPress = (event: any, index: number) => {
    if (event.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
  }

  return (
    <View style={[styles.container, containerStyle]}>
      {Array.from({ length: maxLength }, (_, index) => (
        <TextInput
          key={index}
          ref={(ref) => {
            if (ref) inputsRef.current[index] = ref
          }}
          style={[
            styles.input,
            disabled && styles.disabled,
            style,
          ]}
          value={otp[index] || ''}
          onChangeText={(text) => handleChange(text, index)}
          onKeyPress={(event) => handleKeyPress(event, index)}
          maxLength={1}
          keyboardType="numeric"
          textAlign="center"
          editable={!disabled}
          selectTextOnFocus
        />
      ))}
    </View>
  )
}

type InputOTPGroupProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function InputOTPGroup({ children, style }: InputOTPGroupProps) {
  return (
    <View style={[styles.group, style]}>
      {children}
    </View>
  )
}

type InputOTPSlotProps = {
  index: number
  style?: ViewStyle
}

function InputOTPSlot({ index, style }: InputOTPSlotProps) {
  // This would be used within InputOTPGroup, but simplified here
  return null
}

type InputOTPSeparatorProps = {
  style?: ViewStyle
}

function InputOTPSeparator({ style }: InputOTPSeparatorProps) {
  return (
    <View style={[styles.separator, style]}>
      <Ionicons name="remove" size={16} color="#6b7280" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    backgroundColor: '#ffffff',
    color: '#000000',
  },
  disabled: {
    opacity: 0.5,
  },
  separator: {
    marginHorizontal: 4,
  },
})

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }