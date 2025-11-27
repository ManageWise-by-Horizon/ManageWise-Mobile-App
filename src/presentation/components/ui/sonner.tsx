import * as React from 'react'
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native'
import { useToast } from '../../hooks/use-toast'

type ToasterProps = {
  theme?: 'light' | 'dark' | 'system'
  className?: string
  style?: ViewStyle
}

const Toaster = ({ theme = 'system', style }: ToasterProps) => {
  // This is a placeholder component since sonner is web-specific
  // The actual toast functionality is handled by react-native-toast-message
  return null
}

export { Toaster }