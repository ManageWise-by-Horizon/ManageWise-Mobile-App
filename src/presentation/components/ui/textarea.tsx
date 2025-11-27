import * as React from 'react'
import {
  TextInput,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'

type TextareaProps = {
  value?: string
  defaultValue?: string
  placeholder?: string
  onChangeText?: (text: string) => void
  disabled?: boolean
  className?: string
  style?: ViewStyle | TextStyle
  numberOfLines?: number
}

const Textarea = React.forwardRef<TextInput, TextareaProps>(
  ({
    value,
    defaultValue,
    placeholder,
    onChangeText,
    disabled,
    style,
    numberOfLines = 4,
    ...props
  }, ref) => {
    return (
      <TextInput
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChangeText={onChangeText}
        editable={!disabled}
        multiline={true}
        numberOfLines={numberOfLines}
        style={[styles.textarea, style]}
        textAlignVertical="top"
        {...props}
      />
    )
  }
)

Textarea.displayName = 'Textarea'

const styles = StyleSheet.create({
  textarea: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#ffffff',
    textAlignVertical: 'top',
  },
})

export { Textarea }