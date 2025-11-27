import * as React from 'react'
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'

// Simplified form components for React Native
// react-hook-form integration would need to be added separately

const Form = ({ children, ...props }: any) => {
  return <>{children}</>
}

type FormFieldContextValue = {
  name: string
}

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue,
)

const FormField = ({ name, children }: { name: string; children: React.ReactNode }) => {
  return (
    <FormFieldContext.Provider value={{ name }}>
      {children}
    </FormFieldContext.Provider>
  )
}

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext)
  const itemContext = React.useContext(FormItemContext)

  if (!fieldContext) {
    throw new Error('useFormField should be used within <FormField>')
  }

  const { id } = itemContext

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    error: null, // Simplified - no error handling
  }
}

type FormItemContextValue = {
  id: string
}

const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue,
)

type FormItemProps = {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function FormItem({ className, style, children }: FormItemProps) {
  const id = React.useId()

  return (
    <FormItemContext.Provider value={{ id }}>
      <View style={[styles.item, style]}>
        {children}
      </View>
    </FormItemContext.Provider>
  )
}

type FormLabelProps = {
  className?: string
  style?: TextStyle
  children: React.ReactNode
}

function FormLabel({ className, style, children }: FormLabelProps) {
  const { error, formItemId } = useFormField()

  return (
    <Text
      style={[
        styles.label,
        error && styles.labelError,
        style,
      ]}
      nativeID={formItemId}
    >
      {children}
    </Text>
  )
}

type FormControlProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function FormControl({ children, style }: FormControlProps) {
  return (
    <View style={style}>
      {children}
    </View>
  )
}

type FormDescriptionProps = {
  className?: string
  style?: TextStyle
  children: React.ReactNode
}

function FormDescription({ className, style, children }: FormDescriptionProps) {
  const { formDescriptionId } = useFormField()

  return (
    <Text
      style={[styles.description, style]}
      nativeID={formDescriptionId}
    >
      {children}
    </Text>
  )
}

type FormMessageProps = {
  className?: string
  style?: TextStyle
  children?: React.ReactNode
}

function FormMessage({ className, style, children }: FormMessageProps) {
  const { error } = useFormField()
  const body = error ? String(error) : children

  if (!body) {
    return null
  }

  return (
    <Text style={[styles.message, style]}>
      {body}
    </Text>
  )
}

const styles = StyleSheet.create({
  item: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  labelError: {
    color: '#dc2626', // red-600
  },
  description: {
    fontSize: 12,
    color: '#6b7280', // gray-500
    marginTop: 4,
  },
  message: {
    fontSize: 12,
    color: '#dc2626', // red-600
    marginTop: 4,
  },
})

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
}